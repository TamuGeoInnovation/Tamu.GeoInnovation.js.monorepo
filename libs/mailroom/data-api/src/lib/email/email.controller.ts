import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFiles,
  UseFilters,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { DEFAULT_UPLOAD_LIMITS } from '@tamu-gisc/common/nest/services';

import 'multer';

import { IMailroomEmailOutbound, LogToDatabaseInterceptor, MailroomExceptionFilter } from '@tamu-gisc/mailroom/common';
import { CallerGuard, RequiresScope } from '../callers/caller.guard';
import { Mailer } from '../mailer/mailer.util';

import { EmailService } from './email.service';

@Controller()
@UseGuards(CallerGuard)
export class EmailController {
  constructor(public readonly service: EmailService) {}

  // The health route: it says only that mailroom runs.
  @Get()
  @RequiresScope('public')
  public isRunning() {
    return 200;
  }

  @Get('all')
  @RequiresScope('manage')
  public getAllEmails() {
    return this.service.getAllEmails();
  }

  @Get(':id')
  @RequiresScope('manage')
  public getEmail(@Param('id') id) {
    return this.service.getEmail(id);
  }

  @Delete(':id')
  @RequiresScope('manage')
  public deleteEmail(@Param('id') id) {
    return this.service.deleteEmail(id);
  }

  @Post()
  @RequiresScope('send')
  @UseFilters(MailroomExceptionFilter)
  @UseInterceptors(LogToDatabaseInterceptor)
  public async sendEmail(@Body() body: IMailroomEmailOutbound) {
    return Mailer.sendEmail(body);
  }

  @Post('form')
  @RequiresScope('send')
  @UseFilters(MailroomExceptionFilter)
  // Allow several attachments, while limiting each to 5 MiB (50 MiB total) and bounding form fields.
  @UseInterceptors(
    AnyFilesInterceptor({ limits: { ...DEFAULT_UPLOAD_LIMITS, files: 10, parts: 60 } }),
    LogToDatabaseInterceptor
  )
  public async sendEmailFromFormWithAttachments(
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Body() body: IMailroomEmailOutbound
  ) {
    return Mailer.sendEmail(body, files);
  }
}
