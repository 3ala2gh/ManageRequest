import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    Req,
} from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { AuditLogFilterDto } from './dto/audit-log-filter.dto';
import { HasPermission } from '../permissions/permissions.decorator';
import { PERMISSIONS } from '../permissions/permission.constants';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';

@Controller('audit-log')
export class AuditLogController {
    constructor(private readonly auditLogService: AuditLogService) {}

    // Optional manual endpoint for internal use/testing.
    @HasPermission(PERMISSIONS.VIEW_LOG_AUDIT_PAGE)
    @Post()
    create(@Body() createAuditLogDto: CreateAuditLogDto) {
        return this.auditLogService.create(createAuditLogDto);
    }

    @HasPermission(PERMISSIONS.VIEW_LOG_AUDIT_PAGE)
    @Get()
    findAll(@Query() filters: AuditLogFilterDto) {
        return this.auditLogService.findAll(filters);
    }

    @HasPermission(PERMISSIONS.VIEW_LOG_AUDIT_PAGE)
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.auditLogService.findOne(id);
    }

    @HasPermission(PERMISSIONS.VIEW_LOG_AUDIT_PAGE)
    @Post('daily-summary/email')
    sendDailySummaryEmail(@Req() req?: AuthenticatedRequest) {
        const userId = req?.payload?.userId;
        if (!userId) {
            throw new BadRequestException('User not found');
        }
        return this.auditLogService.sendDailyActivitySummaryEmail(userId);
    }
}
