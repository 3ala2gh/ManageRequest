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
import { UserService } from './user.service';
import { CreateClientDto } from './dto/createClient.dto';
import { searchClientDto } from './dto/searchClientDto.dto';
import { updateClientDto } from './dto/updateClientDto';
import { UpdateUserRoleDto } from './dto/updateUserRole.dto';
import { usersFilterDto } from './dto/usersFilterDto';
import { HasPermission } from '../permissions/permissions.decorator';
import { CreateUserDto } from './dto/createUser.dto';
import { UpdateUserTeamDto } from './dto/updateUserTeam.dto';
import { PERMISSIONS } from '../permissions/permission.constants';
import { RolesService } from '../roles/roles.service';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';

@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly rolesService: RolesService,
    ) {}
    @HasPermission(PERMISSIONS.CREATE_CLIENT)
    @Post('create-client')
    async createClient(
        @Body() createClientDto: CreateClientDto,
        @Req() request: AuthenticatedRequest,
    ) {
        await this.userService.createClient(
            createClientDto,
            request.payload?.userId,
        );
    }

    @HasPermission(PERMISSIONS.EDIT_CLIENT)
    @Patch('update-client/:id')
    async updateClient(
        @Body() updateClientDto: updateClientDto,
        @Param('id', ParseIntPipe) id: number,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.userService.updateClient(
            updateClientDto,
            id,
            request.payload?.userId,
        );
    }

    @HasPermission(PERMISSIONS.UPDATE_ROLE)
    @Patch(':id/role')
    async updateUserRole(
        @Body() updateUserRoleDto: UpdateUserRoleDto,
        @Param('id', ParseIntPipe) id: number,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.userService.updateUserRole(
            updateUserRoleDto.userId,
            updateUserRoleDto.roleId,
            request.payload?.userId,
        );
    }

    @HasPermission(PERMISSIONS.UPDATE_TEAM)
    @Patch('/team')
    async updateUserTeam(
        @Body() updateUserTeamDto: UpdateUserTeamDto,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.userService.updateUserTeam(
            updateUserTeamDto.userId,
            updateUserTeamDto.teamIds,
            request.payload?.userId,
        );
    }

    @HasPermission(PERMISSIONS.VIEW_USER_MANAGEMENT)
    @Get('/getAllUsers')
    async getAllUsers(@Query() filters: usersFilterDto) {
        return this.userService.getAllUsers(filters);
    }

    @HasPermission(PERMISSIONS.VIEW_CLIENT_MANAGEMENT)
    @Get('search-clients')
    async searchclient(@Query() Query: searchClientDto) {
        return this.userService.searchClient(Query);
    }

    @HasPermission(PERMISSIONS.VIEW_USER_MANAGEMENT)
    @Get('get-roles')
    async getRoles() {
        return this.rolesService.getRoles();
    }
    @HasPermission(PERMISSIONS.CREATE_USER)
    @Post('create-user')
    async createUser(
        @Body() createUserDto: CreateUserDto,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.userService.createUser(
            createUserDto,
            request.payload?.userId,
        );
    }
}
