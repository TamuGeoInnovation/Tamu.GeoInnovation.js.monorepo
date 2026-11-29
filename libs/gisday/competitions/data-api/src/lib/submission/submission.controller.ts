import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
  UnprocessableEntityException,
  UploadedFiles,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { DEFAULT_UPLOAD_LIMITS } from '@tamu-gisc/common/nest/services';
import { DeepPartial } from 'typeorm';
import { Duplex } from 'stream';
import { isUUID } from 'class-validator';

import { isOwnerOrPermitted, JwtGuard, Permissions, PermissionsGuard } from '@tamu-gisc/common/nest/auth';
import { parseJsonField, refuseUnsafeImage } from '@tamu-gisc/gisday/platform/data-api';

import { CompetitionSubmission, SubmissionMedia } from '../entities/all.entities';

import { FormService } from '../form/form.service';
import { isDuplicateKey, SubmissionService } from './submission.service';
import { GetSubmissionDto, ValidateSubmissionDto } from '../dtos/dtos';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Multer } from 'multer';

/**
 * The permission that lets organizers read every participant's submissions. Everyone else reads only
 * their own (#1780).
 */
export const READ_ALL_SUBMISSIONS = 'read:competitions';

/**
 * The largest photograph the API accepts, in bytes.
 */
export const MAX_PHOTO_BYTES = 15 * 1024 * 1024;

@Controller('competitions/submissions')
export class SubmissionController {
  constructor(
    private service: SubmissionService,
    private formService: FormService
  ) {}

  /**
   * The signed-in participant's own submissions, for My VGI Submissions (#1791). Who they are comes
   * from the sign-in, so nothing on the page has to know their account id. Declared before
   * `user/:userGuid`, which would otherwise take `me` for an account id.
   */
  @UseGuards(JwtGuard)
  @Get('user/me')
  public async getMySubmissions(@Req() req, @Query('seasonGuid') seasonGuid?: string) {
    return this.service.getUserSubmissions({ userGuid: req.user.sub, seasonGuid });
  }

  @UseGuards(JwtGuard)
  @Get('user/:userGuid')
  public async getUserSubmissions(
    @Req() req,
    @Param('userGuid') userGuid: string,
    @Query('seasonGuid') seasonGuid?: string
  ) {
    assertCanRead(req, userGuid);

    return this.service.getUserSubmissions({ userGuid, seasonGuid });
  }

  @UseGuards(JwtGuard)
  @Get(':guid/images')
  public async getSubmissionImages(@Req() req, @Param() params: GetSubmissionDto) {
    await this._assertCanRead(req, params.guid);

    return this.service.getSubmissionImages(params.guid);
  }

  @UseGuards(JwtGuard)
  @Get(':guid/image')
  public async getSubmissionImage(@Req() req, @Param() param, @Res() res) {
    // One read: the row that carries the photograph also says whose it is.
    const submission = await this.service.getOne({
      where: {
        guid: param.guid
      },
      relations: { blobs: true }
    });

    if (!submission) {
      throw new NotFoundException('Submission not found.');
    }

    assertCanRead(req, submission.userGuid);

    if (!submission.blobs?.length) {
      throw new NotFoundException('This submission has no image.');
    }

    function bufferToStream(myBuuffer) {
      const tmp = new Duplex();
      tmp.push(myBuuffer);
      tmp.push(null);
      return tmp;
    }

    const myReadableStream = bufferToStream(submission.blobs[0].blob);

    myReadableStream.pipe(res);
  }

  @Permissions([READ_ALL_SUBMISSIONS])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Get('admin')
  public async getAdminSubmissions(@Query('seasonGuid') seasonGuid?: string) {
    return this.service.getAdminSubmissions({ seasonGuid });
  }

  /**
   * One submission, to the participant who made it or to an organizer. Only an organizer sees who reviewed it
   * (#1792).
   */
  @UseGuards(JwtGuard)
  @Get(':guid')
  public async getSubmission(@Req() req, @Param() params: GetSubmissionDto) {
    const submission = await this._assertCanRead(req, params.guid);

    if (isOwnerOrPermitted(req?.user, null, READ_ALL_SUBMISSIONS) || !submission.validationStatus) {
      return submission;
    }

    const { verifiedBy: _verifiedBy, ...status } = submission.validationStatus;

    return { ...submission, validationStatus: status };
  }

  @Permissions([READ_ALL_SUBMISSIONS])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Get()
  public getAll() {
    return this.service.getMany({
      relations: { location: true, season: { form: true } }
    });
  }

  /**
   * Publishes the active season's submissions to its ArcGIS Online layer again (#2433).
   */
  @Permissions(['update:competitions'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('arcgis/publish')
  public async publishToArcgis() {
    return this.service.publishActiveSeasonToArcgis();
  }

  @Permissions(['update:competitions'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('validate')
  public async validateSubmission(@Body() body: ValidateSubmissionDto, @Req() req) {
    return this.service.validateSubmission({ ...body, userGuid: req.user.sub });
  }

  /**
   * Records a submission for the signed-in participant. Who submitted it comes from the sign-in, never
   * from the request, so nobody can submit as someone else (#1780).
   *
   * The app names each submission with a `guid` of its own, the same on every attempt to send it, so an
   * upload sent again after its answer was lost returns the submission already saved instead of saving
   * a second one (#1786).
   */
  @UseGuards(JwtGuard)
  @Post('')
  // Keep the existing two-photo, 15 MiB contract (#1786) and cap multipart metadata too.
  @UseInterceptors(
    AnyFilesInterceptor({ limits: { ...DEFAULT_UPLOAD_LIMITS, fileSize: MAX_PHOTO_BYTES, files: 2, parts: 52 } })
  )
  public async insert(@Req() req, @Body() body: SubmissionBody, @UploadedFiles() files?: Array<Express.Multer.File>) {
    // Without a season, the lookup below would match any; without an answer or a location, nothing can be saved (#3495).
    if (!body?.season || body.value === undefined || body.location === undefined) {
      throw new BadRequestException('Incomplete submission.');
    }

    const season = await this.formService.getSeason(body.season);

    if (!season) {
      throw new UnprocessableEntityException('Competition season not found.');
    }

    if (!season.allowSubmissions) {
      throw new BadRequestException('Submissions are disabled for this season.');
    }

    if (body.guid !== undefined && !isUUID(body.guid)) {
      throw new BadRequestException('A submission id must be a UUID.');
    }

    const existing = await this._alreadySaved(req, body.guid);

    if (existing) {
      return existing;
    }

    const sub: DeepPartial<CompetitionSubmission> = {
      guid: body.guid,
      value: parseJsonField(body.value, 'value'),
      userGuid: req.user.sub,
      location: parseJsonField(body.location, 'location'),
      season: season
    };

    // Checked as every GIS Day image upload is, by content: a JPEG or PNG within the pixel limits, stored as the type it is
    // rather than the one the sender named (#2937, #2967). Before anything is saved, so a refused photograph keeps nothing.
    const entityFiles = (files ?? []).map((upload) => {
      const file = refuseUnsafeImage(upload, 'A photograph');
      const _file: DeepPartial<SubmissionMedia> = {
        blob: file.buffer,
        mimeType: file.mimetype,
        fieldName: file.fieldname
      };

      return _file;
    });

    try {
      return await this.service.createCompetitionSubmission(sub, entityFiles);
    } catch (err) {
      // The same submission, sent again while the first was still being saved: return that one.
      const saved = isDuplicateKey(err) ? await this._alreadySaved(req, body.guid) : undefined;

      if (saved) {
        return saved;
      }

      throw err;
    }
  }

  /**
   * The submission already saved under the id the app sent, when the signed-in user saved it; 409 when
   * someone else did (#1786).
   */
  private async _alreadySaved(req, submissionGuid?: string) {
    const existing = submissionGuid !== undefined ? await this.service.getSubmissionByGuid(submissionGuid) : undefined;

    if (existing && !isOwnerOrPermitted(req.user, existing.userGuid)) {
      throw new ConflictException('A submission with this id already exists.');
    }

    return existing ?? undefined;
  }

  /**
   * The submission, when the signed-in user made it or may read every submission.
   */
  private async _assertCanRead(req, submissionGuid: string) {
    const submission = await this.service.getSubmissionByGuid(submissionGuid);

    if (!submission) {
      throw new NotFoundException('Submission not found.');
    }

    assertCanRead(req, submission.userGuid);

    return submission;
  }
}

/**
 * A submission as the app sends it, each field a form field: the competition season's GIS Day season, the app's own id
 * for it, and the answers and location as JSON. Express 5 leaves the body undefined when nothing is sent.
 */
type SubmissionBody = { season?: string; guid?: string; value?: string; location?: string } | undefined;

/**
 * Lets the request through when it is from `ownerGuid` or from someone who may read every submission.
 */
function assertCanRead(req, ownerGuid: string) {
  if (!isOwnerOrPermitted(req?.user, ownerGuid, READ_ALL_SUBMISSIONS)) {
    throw new ForbiddenException('You can only see your own submissions.');
  }
}
