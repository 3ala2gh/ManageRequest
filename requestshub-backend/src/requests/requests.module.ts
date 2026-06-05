import { Module } from '@nestjs/common';
import { RequestsService } from './requests.service';
import { RequestsController } from './requests.controller';
import { RequestsGateway } from './requests.gateway';
import { ChangeRequestStatusGuard } from './guards/change-request-status.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { MailModule } from '../mail/mail.module';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { OpenAiModule } from '../open-ai/open-ai.module';
import { SendSummaryEmailHelper } from '../Helper/sendSummaryEmail';

@Module({
    imports: [PrismaModule, MailModule, AuditLogModule, OpenAiModule],
    controllers: [RequestsController],
    providers: [
        RequestsService,
        RequestsGateway,
        ChangeRequestStatusGuard,
        SendSummaryEmailHelper,
    ],
})
export class RequestsModule {}
