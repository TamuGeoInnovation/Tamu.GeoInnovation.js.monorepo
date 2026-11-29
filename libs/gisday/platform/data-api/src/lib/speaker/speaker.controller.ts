import { Body, Controller, Delete, Get, Param, Patch, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { type DeepPartial } from 'typeorm';

import { AllowAny, JwtGuard, Permissions, PermissionsGuard } from '@tamu-gisc/common/nest/auth';
import { DEFAULT_UPLOAD_LIMITS } from '@tamu-gisc/common/nest/services';

import { Speaker } from '../entities/all.entity';
import { SpeakerProvider } from './speaker.provider';
import { RequiredListPipe } from '../_base/required-body';
import { found } from '../_base/base-provider';

@Controller('speakers')
export class SpeakerController {
  constructor(private readonly provider: SpeakerProvider) {}

  // Read by the public pages and the admin pages alike. The token, when there is one, says whether the caller may
  // see the private fields, which PrivateFieldsInterceptor removes otherwise (contact details, a speaker's email).
  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('season/active')
  public async getActiveEntities() {
    return this.provider.getSpeakersForActiveSeason();
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('season/:guid')
  public async getSpeakersForSeason(@Param('guid') seasonGuid) {
    return this.provider.getSpeakersForSeason(seasonGuid);
  }

  /**
   * The active season's speakers with each one's sessions, for the admin Speakers list (#441). Behind `update:speakers`,
   * as the badges dashboard's list is, because the sessions include those hidden from the public schedule; the public
   * `season/active` above leaves them out.
   */
  @Permissions(['update:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Get('sessions/season/active')
  public async getActiveEntitiesWithSessions() {
    return this.provider.getSpeakersForActiveSeason(true);
  }

  /** A season's speakers with each one's sessions, for the admin Speakers list (#441), as the route above. */
  @Permissions(['update:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Get('sessions/season/:guid')
  public async getSpeakersWithSessionsForSeason(@Param('guid') seasonGuid: string) {
    return this.provider.getSpeakersForSeason(seasonGuid, true);
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('organizers/season/active')
  public async getActiveOrganizers() {
    return this.provider.getOrganizersForActiveSeason();
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('organizers/season/:guid')
  public async getOrganizersForSeason(@Param('guid') seasonGuid: string) {
    return this.provider.getOrganizersForSeason(seasonGuid);
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('organizers')
  public async getOrganizingEntities() {
    return this.provider.getAllTimeOrganizers();
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('participating')
  public async getParticipatingSpeakersForActiveSeason() {
    return this.provider.getSpeakersForActiveSeasonInEvents(true);
  }

  /**
   * Every speaker in a season's sessions, with or without a photo or bio, for the Speaker badges dashboard (#2995): each
   * presenter needs a badge, and the public list below keeps only those with both, which left out the new competition
   * finalists until they uploaded a photo.
   */
  @Permissions(['update:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Get('participating/season/:guid/all')
  public async getAllParticipatingSpeakersForSeason(@Param('guid') seasonGuid: string) {
    return this.provider.getSpeakersForSeasonInEvents(seasonGuid, false);
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('participating/season/:guid')
  public async getParticipatingSpeakersForSeason(@Param('guid') seasonGuid: string) {
    return this.provider.getSpeakersForSeasonInEvents(seasonGuid, true);
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get(':guid')
  public async getEntity(@Param('guid') guid) {
    return found(await this.provider.getPresenter(guid), guid);
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get()
  public async getEntities() {
    return this.provider.getPresenters();
  }

  /** Marks speakers' badges printed, each with what its badge said (#2908). */
  @Permissions(['update:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('badges/printed')
  public async markBadgesPrinted(@Body('badges') badges: Array<{ guid?: unknown; text?: unknown } | null> | undefined) {
    return this.provider.markBadgesPrinted(badges);
  }

  /** Clears speakers' printed mark (#2908). */
  @Permissions(['update:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('badges/not-printed')
  public async clearBadgesPrinted(@Body('guids') guids: Array<unknown> | undefined) {
    return this.provider.clearBadgesPrinted(guids);
  }

  @Permissions(['create:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('bulk')
  public async postBulkSpeakers(@Body(new RequiredListPipe('speakers')) payload) {
    return this.provider.insertBulk(payload);
  }

  @Permissions(['create:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('clone')
  public copy(@Body('seasonGuid') seasonGuid: string, @Body('existingEntityGuids') existingEntityGuids: Array<string>) {
    return this.provider.copySpeakersIntoSeason(seasonGuid, existingEntityGuids);
  }

  @Permissions(['create:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('')
  @UseInterceptors(FileInterceptor('file', { limits: { ...DEFAULT_UPLOAD_LIMITS } }))
  public async speakerAndInfo(@Body() body, @UploadedFile() file) {
    const _speaker: DeepPartial<Speaker> = body;
    return this.provider.insertWithInfo(_speaker, file);
  }

  @Permissions(['update:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Patch(':guid')
  @UseInterceptors(FileInterceptor('file', { limits: { ...DEFAULT_UPLOAD_LIMITS } }))
  public async updateSpeakerInfo(@Param('guid') guid: string, @Body() body: DeepPartial<Speaker>, @UploadedFile() file) {
    return this.provider.updateWithInfo(guid, body, file);
  }

  @Permissions(['delete:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Delete(':guid')
  public deleteEntity(@Param('guid') guid: string) {
    return this.provider.deleteEntities(guid);
  }

  @Permissions(['delete:speakers'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Delete()
  public deleteManyEntities(@Body('guid') guid: string) {
    return this.provider.deleteEntities(guid);
  }
}
