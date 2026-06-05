import { Body, Controller, Get, Post } from '@nestjs/common';
import { MailService } from './mail.service';
import { HasPermission } from '../permissions/permissions.decorator';
import { PERMISSIONS } from '../permissions/permission.constants';

@Controller('mail')
export class MailController {
    constructor(private readonly mailService: MailService) {}
    @HasPermission(PERMISSIONS.CREATE_CLIENT)
    @Post('resend-invitation-email')
    async resendInvitationEmail(
        @Body() { email, length }: { email: string; length: number },
    ) {
        this.mailService.resendRegisterEmail(email, length);
    }

    @Get('test-email')
    async testEmail() {}
}
