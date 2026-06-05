import {
    BadRequestException,
    Body,
    Controller,
    Post,
    Req,
    UploadedFile,
    UseFilters,
    UseGuards,
    UseInterceptors,
    Get,
    Request,
    Query,
    Patch,
    Param,
    ParseIntPipe,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { RequestsService } from './requests.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { MulterExceptionFilter } from './filters/multer-exception.filter';
import {
    buildAttachmentPath,
    requestAttachmentUploadOptions,
    sanitizeFilename,
    type RequestWithUploadValidationError,
} from './upload/request-upload.config';
import { AuthGuard } from '../auth/auth.guard';
import { RequestFilteringDto } from './dto/request-filtering.dto';
import { RequestDashboardFilteringDto } from './dto/request-dashboard-filtering.dto';
import { HasPermission } from '../permissions/permissions.decorator';
import {
    ChangeRequestStatusDto,
    ChangeRequestStatusPayloadDto,
} from './dto/change-request-status.dto';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';
import { AddRequestNoteDto } from './dto/add-request-note.dto';
import { PERMISSIONS } from '../permissions/permission.constants';
import { AssignRequestUserDto } from './dto/assign-request-user.dto';
import {
    ChangeRequestStatusGuard,
    type ChangeRequestStatusContext,
} from './guards/change-request-status.guard';
import { PermissionsGuard } from '../permissions/permissions.guard';
@Controller('requests')
@UseFilters(new MulterExceptionFilter())
export class RequestsController {
    constructor(private readonly requestsService: RequestsService) {}

    @Get('/me')
    @HasPermission(PERMISSIONS.VIEW_CLIENT_DASHBOARD)
    getMyRequests(@Request() request, @Query() query: RequestFilteringDto) {
        return this.requestsService.getMyRequests(
            request.payload.userId,
            query,
        );
    }

    @Get('/statuses')
    @HasPermission(
        PERMISSIONS.VIEW_CLIENT_DASHBOARD,
        PERMISSIONS.VIEW_REQUEST_DASHBOARD,
    )
    getRequestStatuses() {
        return this.requestsService.getRequestStatuses();
    }

    @Get('/dash')
    @HasPermission(PERMISSIONS.VIEW_REQUEST_DASHBOARD)
    getUserRequests(
        @Req() request?: AuthenticatedRequest,
        @Query() query?: RequestDashboardFilteringDto,
    ) {
        const userId = request?.payload?.userId;
        if (!userId) throw new BadRequestException('something went wrong ');
        return this.requestsService.getUserRequests(userId, query ?? {});
    }

    @Get('/:id')
    @HasPermission(
        PERMISSIONS.VIEW_CLIENT_DASHBOARD,
        PERMISSIONS.VIEW_REQUEST_DASHBOARD,
    )
    getRequestById(
        @Param('id', ParseIntPipe) requestId: number,
        @Req() req?: AuthenticatedRequest,
    ) {
        const userId = req?.payload?.userId;
        if (!userId) {
            throw new BadRequestException('Invalid user');
        }

        return this.requestsService.getRequestById(requestId, userId);
    }

    @Post()
    @HasPermission(PERMISSIONS.CREATE_REQUEST)
    @UseInterceptors(
        FileInterceptor('attachment', requestAttachmentUploadOptions),
    )
    async createRequest(
        @Body() requestDto: CreateRequestDto,
        @UploadedFile() attachment?: Express.Multer.File,
        @Req() req?: RequestWithUploadValidationError,
    ) {
        if (req?.fileValidationError) {
            throw new BadRequestException(req.fileValidationError);
        }

        const attachmentPath = attachment
            ? buildAttachmentPath(attachment.filename)
            : null;

        const attachmentOriginalName = attachment
            ? sanitizeFilename(attachment.originalname)
            : null;

        const userId = req?.payload?.userId;
        return this.requestsService.createRequest(
            requestDto,
            attachmentPath,
            attachmentOriginalName,
            userId,
        );
    }

    @Patch('/status')
    @HasPermission(PERMISSIONS.VIEW_REQUEST_DASHBOARD)
    @UseGuards(AuthGuard, PermissionsGuard, ChangeRequestStatusGuard)
    async changeRequestStatus(
        @Body() dto: ChangeRequestStatusPayloadDto,
        @Req() req?: AuthenticatedRequest,
    ) {
        const context = (req as AuthenticatedRequest & { changeRequestStatusContext?: ChangeRequestStatusContext; })?.changeRequestStatusContext;
        if (!context) {
            throw new BadRequestException('Invalid request context');
        }

        return this.requestsService.changeRequestStatus(
            dto.requestId,
            dto.statusId,
            context.actor,
            context.request,
        );
    }

    @Post('/:id/reminder')
    @HasPermission(PERMISSIONS.SEND_REMINDER)
    sendReminder(
        @Param('id', ParseIntPipe) requestId: number,
        @Req() req?: AuthenticatedRequest,
    ) {
        const userId = req?.payload?.userId;
        if (!userId) {
            throw new BadRequestException('invalid user');
        }
        return this.requestsService.sendReminder(requestId, userId);
    }

    @Post('/:id/notes')
    @HasPermission(PERMISSIONS.VIEW_REQUEST_DASHBOARD)
    addRequestNote(
        @Param('id', ParseIntPipe) requestId: number,
        @Body() dto: AddRequestNoteDto,
        @Req() req?: AuthenticatedRequest,
    ) {
        const userId = req?.payload?.userId;
        if (!userId) {
            throw new BadRequestException('invalid user');
        }

        return this.requestsService.addRequestNote(
            requestId,
            userId,
            dto.note,
            dto.mentionedUserIds ?? [],
        );
    }

    @Patch('/:id/assign')
    @HasPermission(PERMISSIONS.ASSIGN_USER_TO_REQUEST)
    assignRequestUser(
        @Param('id', ParseIntPipe) requestId: number,
        @Body() dto: AssignRequestUserDto,
        @Req() req?: AuthenticatedRequest,
    ) {
        const actorUserId = req?.payload?.userId;
        if (!actorUserId) {
            throw new BadRequestException('invalid user');
        }

        return this.requestsService.assignRequestUser(
            requestId,
            dto.assigneeUserId,
            actorUserId,
        );
    }

   
}
