import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';

import { JwtGuard, Permissions, PermissionsGuard } from '@tamu-gisc/common/nest/auth';
import { isLatLonPolygon } from '@tamu-gisc/common/utils/geometry';

import { EventLocation } from '../entities/all.entity';
import { EventLocationService } from './event-location.service';
import { found } from '../_base/base-provider';

@Controller('event-locations')
export class EventLocationController {
  constructor(private readonly ebs: EventLocationService) {}

  @Get('season/active')
  public async getActive() {
    return this.ebs.getEventLocationsForActiveSeason();
  }

  @Get('season/:guid')
  public async getEventLocationsForSeason(@Param('guid') seasonGuid: string) {
    return this.ebs.getEventLocationsForSeason(seasonGuid);
  }

  @Get(':guid')
  public async getEntity(@Param('guid') guid) {
    return found(
      await this.ebs.findOne({
        where: {
          guid: guid
        },
        relations: { place: true }
      }),
      guid
    );
  }

  @Get()
  public async getEntities() {
    return this.ebs.getEntities();
  }

  @Permissions(['create:event-locations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('clone')
  public async copy(@Body() body: { seasonGuid: string; existingEntityGuids: Array<string> }) {
    return this.ebs.copyEventLocationsIntoSeason(body.seasonGuid, body.existingEntityGuids);
  }

  @Permissions(['create:event-locations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post()
  public async insertEntity(@Body() body: Partial<EventLocation>) {
    assertCheckInZone(body);

    return this.ebs.create(body);
  }

  @Permissions(['update:event-locations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Patch(':guid')
  public async updateEntity(@Param('guid') guid: string, @Body() body: Partial<EventLocation>) {
    assertCheckInZone(body);

    return this.ebs.update(guid, body);
  }

  @Permissions(['delete:event-locations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Delete(':guid')
  public deleteEntity(@Param('guid') guid: string) {
    return this.ebs.deleteEntities(guid);
  }

  @Permissions(['delete:event-locations'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Delete()
  public deleteMany(@Body('guid') guid: string) {
    return this.ebs.deleteEntities(guid);
  }
}

/**
 * A check-in zone, when one is given, must be at least three corners in range, in order around it so
 * its sides do not cross: a malformed one would refuse every check-in, or let in people who are not
 * there (#1766). `null` removes it.
 */
function assertCheckInZone(body: Partial<EventLocation> | undefined) {
  if (body?.checkInZone !== undefined && body.checkInZone !== null && !isLatLonPolygon(body.checkInZone)) {
    throw new BadRequestException(
      'A check-in zone needs at least three corners, in order around it, each a latitude and longitude.'
    );
  }
}
