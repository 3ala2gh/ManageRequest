import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    Req,
} from '@nestjs/common';
import { HasPermission } from '../permissions/permissions.decorator';
import { PERMISSIONS } from '../permissions/permission.constants';
import { RolesService } from './roles.service';
import { RolesManagementFilterDto } from './dto/roles-management-filter.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { GetRolesQueryDto } from './dto/get-roles-query.dto';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';

@Controller('roles')
export class RolesController {
    constructor(private readonly rolesService: RolesService) {}

    @HasPermission(PERMISSIONS.VIEW_USER_MANAGEMENT)
    @Get()
    async getRoles(@Query() query: GetRolesQueryDto) {
        return this.rolesService.getRoles(query.excludeClient ?? true);
    }

    @HasPermission(PERMISSIONS.VIEW_ROLES_MANAGEMENT)
    @Get('management')
    async getRolesManagement(@Query() query: RolesManagementFilterDto) {
        return this.rolesService.getRolesManagement(query);
    }

    @HasPermission(PERMISSIONS.UPDATE_ROLE)
    @Post()
    async createRole(
        @Body() body: CreateRoleDto,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.rolesService.createRole(body, request.payload?.userId);
    }

    @HasPermission(PERMISSIONS.UPDATE_ROLE)
    @Patch(':id')
    async updateRole(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: UpdateRoleDto,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.rolesService.updateRole(id, body, request.payload?.userId);
    }
}
