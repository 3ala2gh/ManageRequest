import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Patch,
    Req,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { HasPermission } from '../permissions/permissions.decorator';
import { PERMISSIONS } from '../permissions/permission.constants';
import * as authenticatedRequestType from '../auth/types/authenticated-request.type';

@Controller('notifications')
export class NotificationController {
    constructor(private readonly notificationService: NotificationService) {}

    @Get('/me')
    @HasPermission(PERMISSIONS.VIEW_NOTIFICATION)
    getMyNotifications(
        @Req() req?: authenticatedRequestType.AuthenticatedRequest,
    ) {
        const userId = req?.payload?.userId;
        if (!userId) {
            throw new BadRequestException('invalid user');
        }
        return this.notificationService.getMyNotifications(userId);
    }

    @Patch('/read')
    @HasPermission(PERMISSIONS.VIEW_NOTIFICATION)
    markMyNotificationsAsRead(
        @Req() req?: authenticatedRequestType.AuthenticatedRequest,
        @Body() body?: { notificationIds?: number[] },
    ) {
        const userId = req?.payload?.userId;
        if (!userId) {
            throw new BadRequestException('invalid user');
        }

        return this.notificationService.markMyNotificationsAsRead(
            userId,
            body?.notificationIds,
        );
    }
}
