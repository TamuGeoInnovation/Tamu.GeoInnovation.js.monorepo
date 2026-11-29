import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { type DeepPartial } from 'typeorm';

import { JwtGuard, Permissions, PermissionsGuard } from '@tamu-gisc/common/nest/auth';

import { Tag } from '../entities/all.entity';
import { TagProvider } from './tag.provider';
import { RequiredBodyPipe, RequiredListPipe } from '../_base/required-body';
import { found } from '../_base/base-provider';

@Controller('tags')
export class TagController {
  constructor(private readonly provider: TagProvider) {}

  @Get('season/active')
  public getActive() {
    return this.provider.getTagsForActiveSeason();
  }

  @Get('season/:guid')
  public getTagsForSeason(@Param('guid') seasonGuid: string) {
    return this.provider.getTagsForSeason(seasonGuid);
  }

  /**
   * The sessions that have a tag, for its admin page (#3033). For admins only, as editing the tag is: it lists sessions
   * hidden from the public schedule too.
   */
  @Permissions(['update:tags'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Get(':guid/sessions')
  public async getSessions(@Param('guid') guid: string) {
    return this.provider.getSessions(guid);
  }

  @Get(':guid')
  public async getEntity(@Param('guid') guid) {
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
  public async getTags() {
    return this.provider.getTags();
  }

  @Permissions(['create:tags'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('/bulk')
  public async insertTags(@Body('tags', new RequiredListPipe('tags')) tags: Array<Tag>) {
    const _tags: Partial<Tag>[] = tags.map((value: Tag) => {
      const tag: Partial<Tag> = {
        name: value.name
      };

      return tag;
    });

    return this.provider.insertTags(_tags);
  }

  @Permissions(['create:tags'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post('clone')
  public async copy(
    @Body('seasonGuid') seasonGuid: string,
    @Body('existingEntityGuids') existingEntityGuids: Array<string>
  ) {
    return this.provider.copyTagsIntoSeason(seasonGuid, existingEntityGuids);
  }

  @Permissions(['create:tags'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Post()
  public async insertEntity(@Body(RequiredBodyPipe) dto: Partial<Tag>) {
    return this.provider.createTag(dto);
  }

  @Permissions(['update:tags'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Patch(':guid')
  public async updateEntity(@Param('guid') guid: string, @Body(RequiredBodyPipe) body: DeepPartial<Tag>) {
    return this.provider.update(guid, body);
  }

  @Permissions(['delete:tags'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Delete(':guid')
  public delete(@Param('guid') guid: string) {
    return this.provider.deleteEntities(guid);
  }

  @Permissions(['delete:tags'])
  @UseGuards(JwtGuard, PermissionsGuard)
  @Delete()
  public deleteMany(@Body('guid') guid: string) {
    return this.provider.deleteEntities(guid);
  }
}
