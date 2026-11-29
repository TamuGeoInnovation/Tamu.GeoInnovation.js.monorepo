import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { type DeepPartial } from 'typeorm';

import { JwtGuard, Permissions, PermissionsGuard } from '@tamu-gisc/common/nest/auth';

import { ClassProvider } from './class.provider';
import { Class } from '../entities/all.entity';
import { RequiredBodyPipe } from '../_base/required-body';
import { found } from '../_base/base-provider';

@Controller('classes')
export class ClassController {
  constructor(private readonly provider: ClassProvider) {}

  @Get('season/active')
  public async getClassesForActiveSeason() {
    return this.provider.getClassesForActiveSeason();
  }

  @Get('season/:guid')
  public async getClassesForSeason(@Param('guid') seasonGuid: string) {
    return this.provider.getClassesForSeason(seasonGuid);
  }

  @Permissions(['read:classes'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Get(':guid/attendance/export')
  public async exportAttendance(@Param('guid') guid) {
    return this.provider.getSimplifiedAttendance(guid);
  }

  @Permissions(['read:classes'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Get(':guid/attendance')
  public async getAttendanceForClass(@Param('guid') guid) {
    return this.provider.getClassStudents(guid);
  }

  @Get(':guid')
  public async getClass(@Param('guid') guid) {
    return found(
      await this.provider.findOne({
        where: {
          guid: guid
        }
      }),
      guid
    );
  }

  @Get()
  public async getClasses() {
    return this.provider.find();
  }

  @UseGuards(JwtGuard, PermissionsGuard)
  @Permissions(['create:classes'])
  @Post('clone')
  public async copyClassIntoSeason(@Body() body: { seasonGuid: string; existingEntityGuids: Array<string> }) {
    return this.provider.copyClassesIntoSeason(body.seasonGuid, body.existingEntityGuids);
  }

  @UseGuards(JwtGuard, PermissionsGuard)
  @Permissions(['create:classes'])
  @Post()
  // Not validated, on purpose: Class is the entity and declares no class-validator rules, so the global pipe's
  // forbidUnknownValues would refuse every body and whitelist would strip every field (#2113). DeepPartial reaches
  // the pipe as Object, which it passes through, as the PATCH below has always done.
  public async insertClass(@Body(RequiredBodyPipe) body: DeepPartial<Class>) {
    return this.provider.createClass(body);
  }

  @UseGuards(JwtGuard, PermissionsGuard)
  @Permissions(['update:classes'])
  @Patch(':guid')
  public async updateEntity(@Param('guid') guid, @Body(RequiredBodyPipe) body: DeepPartial<Class>) {
    return this.provider.update(guid, body);
  }

  @UseGuards(JwtGuard, PermissionsGuard)
  @Permissions(['delete:classes'])
  @Delete(':guid')
  public deleteEntity(@Param('guid') guid: string) {
    // Returned, so a failed delete answers its error instead of 200 (#3951).
    return this.provider.deleteEntities(guid);
  }

  @UseGuards(JwtGuard, PermissionsGuard)
  @Permissions(['delete:classes'])
  @Delete()
  public deleteMany(@Body('guid') guid: string) {
    return this.provider.deleteEntities(guid);
  }
}
