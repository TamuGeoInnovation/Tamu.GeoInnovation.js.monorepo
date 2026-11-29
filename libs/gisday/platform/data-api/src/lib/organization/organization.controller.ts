import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { AllowAny, JwtGuard, Permissions, PermissionsGuard } from '@tamu-gisc/common/nest/auth';
import { DEFAULT_UPLOAD_LIMITS } from '@tamu-gisc/common/nest/services';

import { OrganizationService } from './organization.service';
import { Organization } from '../entities/all.entity';
import { found } from '../_base/base-provider';

@Controller('organizations')
export class OrganizationController {
  constructor(private readonly orgService: OrganizationService) {}

  // Read by the public pages and the admin pages alike. The token, when there is one, says whether the caller may
  // see the private fields, which PrivateFieldsInterceptor removes otherwise (contact details, a speaker's email).
  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('season/active')
  public getActive() {
    return this.orgService.getOrganizationsForActiveSeason();
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('season/:guid')
  public getOrgsForSeason(@Param('guid') guid: string) {
    return this.orgService.getOrganizationsForSeason(guid);
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get('active-events')
  public activeSeasonOrgs() {
    return this.orgService.getOrgsWithEvents();
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get(':guid')
  public async findOne(@Param('guid') guid: string) {
    return found(await this.orgService.getOrganization(guid), guid);
  }

  @UseGuards(JwtGuard)
  @AllowAny()
  @Get()
  public findAll() {
    return this.orgService.getOrganizations();
  }

  @Permissions(['create:organizations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('clone')
  public copy(@Body('seasonGuid') seasonGuid: string, @Body('existingEntityGuids') existingEntityGuids: Array<string>) {
    return this.orgService.copyOrganizationsIntoSeason(seasonGuid, existingEntityGuids);
  }

  @Permissions(['create:organizations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { ...DEFAULT_UPLOAD_LIMITS } }))
  public create(@Body() creteOrgDto: Partial<Organization>, @UploadedFile() file?: Express.Multer.File) {
    return this.orgService.createOrganization(creteOrgDto, file);
  }

  @Permissions(['update:organizations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Patch(':guid')
  @UseInterceptors(FileInterceptor('file', { limits: { ...DEFAULT_UPLOAD_LIMITS } }))
  public update(
    @Param('guid') guid: string,
    @Body() updateOrgDto: Partial<Organization>,
    @UploadedFile() file: Express.Multer.File
  ) {
    return this.orgService.updateOrganization(guid, updateOrgDto, file);
  }

  @Permissions(['delete:organizations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Delete(':guid')
  public remove(@Param('guid') guid: string) {
    return this.orgService.deleteEntities(guid);
  }

  @Permissions(['delete:organizations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Delete()
  public removeMany(@Body('guid') guid: string) {
    return this.orgService.deleteEntities(guid);
  }
}
