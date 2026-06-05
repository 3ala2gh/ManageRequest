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
import { TeamsService } from './teams.service';
import { HasPermission } from '../permissions/permissions.decorator';
import { CreateTeamDto } from './dto/CreateTeam.dto';
import { PERMISSIONS } from '../permissions/permission.constants';
import { UpdateTeamDto } from './dto/UpdateTeam.dto';
import { TeamsFilterDto } from './dto/TeamsFilter.dto';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';

@Controller('teams')
export class TeamsController {
    constructor(private readonly teamsService: TeamsService) {}
    @HasPermission(PERMISSIONS.VIEW_TEAMS_MANAGEMENT)
    @Get('all-teams')
    async getAll(@Query() filters: TeamsFilterDto) {
        return await this.teamsService.getAllTeams(filters);
    }

    @HasPermission(PERMISSIONS.CREATE_TEAM, PERMISSIONS.VIEW_TEAMS_MANAGEMENT)
    @Post('create-Team')
    async createTeam(
        @Body() body: CreateTeamDto,
        @Req() request: AuthenticatedRequest,
    ) {
        return await this.teamsService.createTeam(
            body,
            request.payload?.userId,
        );
    }

    @HasPermission(PERMISSIONS.EDIT_TEAM)
    @Patch('update-Team')
    async updateTeam(
        @Body() body: UpdateTeamDto,
        @Req() request: AuthenticatedRequest,
    ) {
        return await this.teamsService.updateTeam(
            body,
            request.payload?.userId,
        );
    }

    @HasPermission(PERMISSIONS.VIEW_MEMBERS_TEAM)
    @Get(':id/users')
    async getTeamUsers(@Param('id', ParseIntPipe) teamId: number) {
        return this.teamsService.getTeamUsers(teamId);
    }
}
