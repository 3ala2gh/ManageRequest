import {
    ConflictException,
    Injectable,
    NotFoundException,
    InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamDto } from './dto/CreateTeam.dto';
import { UpdateTeamDto } from './dto/UpdateTeam.dto';
import { TeamsFilterDto } from './dto/TeamsFilter.dto';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AUDIT_ACTIONS } from '../audit-log/audit-actions.constants';

@Injectable()
export class TeamsService {
    constructor(
        private prisma: PrismaService,
        private auditLogService: AuditLogService,
    ) {}

    async getAllTeams(filters: TeamsFilterDto) {
        const pageNumber = Number(filters.pageNumber) || 1;
        const pageSize = Number(filters.pageSize) || 10;
        const sortDirection = filters.sortDirection === 'desc' ? 'desc' : 'asc';
        const search = filters.search?.trim().toLowerCase() ?? '';
        const memberCountSearch = /^\d+$/.test(search) ? Number(search) : null;

        try {
            const where = {
                ...(filters.color ? { color: filters.color } : {}),
                ...(filters.icon ? { icon: filters.icon } : {}),
            };

            const allMatchingTeams = await this.prisma.teams.findMany({
                where,
                include: {
                    clients: true,
                    users: {
                        where: {
                            role: {
                                roleName: {
                                    not: 'CLIENT',
                                },
                            },
                        },
                    },
                },
                orderBy: { id: sortDirection },
            });

            const filteredTeams = allMatchingTeams.filter((team) => {
                if (!search) return true;

                const nameMatch = team.name.toLowerCase().includes(search);
                const memberCountMatch =
                    memberCountSearch !== null &&
                    team.users.length === memberCountSearch;

                return nameMatch || memberCountMatch;
            });

            const total = filteredTeams.length;
            const start = (pageNumber - 1) * pageSize;
            const teams = filteredTeams.slice(start, start + pageSize);

            const availableFilters = await this.prisma.teams.findMany({
                select: { color: true, icon: true },
            });

            return {
                teams,
                total,
                pageNumber,
                pageSize,
                hasNextPage: pageNumber * pageSize < total,
                filters: {
                    colors: Array.from(
                        new Set(availableFilters.map((team) => team.color)),
                    ),
                    icons: Array.from(
                        new Set(availableFilters.map((team) => team.icon)),
                    ),
                },
            };
        } catch (error: any) {
            throw new InternalServerErrorException(error.message);
        }
    }
    async createTeam(body: CreateTeamDto, actorId?: number) {
        const { name, color, icon } = body;
        try {
            const team = await this.prisma.teams.create({
                data: {
                    name,
                    color,
                    icon,
                },
                include: {
                    clients: true,
                    users: true,
                },
            });

            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.TEAM_CREATED,
                itemType: 'TEAM',
                itemId: team.id,
                itemLabel: team.name,
            });

            return team;
        } catch (error: any) {
            throw new InternalServerErrorException('Failed to create team');
        }
    }

    async updateTeam(body: UpdateTeamDto, actorId?: number) {
        const { id, name, color, icon } = body;

        try {
            const team = await this.prisma.teams.findUnique({
                where: { id },
            });

            if (!team) {
                throw new NotFoundException('Team not found');
            }

            const existingName = await this.prisma.teams.findFirst({
                where: {
                    id: { not: id },
                    name: {
                        equals: name,
                        mode: 'insensitive',
                    },
                },
            });

            if (existingName) {
                throw new ConflictException('Team name already exists');
            }

            const updatedTeam = await this.prisma.teams.update({
                where: { id },
                data: { name, color, icon },
                include: {
                    clients: true,
                    users: true,
                },
            });

            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.TEAM_UPDATED,
                itemType: 'TEAM',
                itemId: id,
                itemLabel: updatedTeam.name,
            });

            return updatedTeam;
        } catch (error: any) {
            if (
                error instanceof NotFoundException ||
                error instanceof ConflictException
            ) {
                throw error;
            }

            throw new InternalServerErrorException('Failed to update team');
        }
    }

    async getTeamUsers(teamId: number) {
        const team = await this.prisma.teams.findUnique({
            where: { id: teamId },
            select: {
                id: true,
                name: true,
                users: {
                    where: {
                        role: {
                            roleName: {
                                not: 'CLIENT',
                            },
                        },
                    },
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: {
                            select: {
                                id: true,
                                roleName: true,
                            },
                        },
                    },
                    orderBy: { name: 'asc' },
                },
            },
        });

        if (!team) {
            throw new NotFoundException('Team not found');
        }

        const userIds = team.users.map((user) => user.id);

        const assignedRequests =
            userIds.length > 0
                ? await this.prisma.request.findMany({
                      where: {
                          userId: { in: userIds },
                          client: {
                              teamId,
                          },
                      },
                      select: {
                          userId: true,
                          status: {
                              select: {
                                  name: true,
                              },
                          },
                      },
                  })
                : [];

        const requestStatsByUser = assignedRequests.reduce<
            Record<
                number,
                {
                    completedCount: number;
                    toDoCount: number;
                    inProgressCount: number;
                }
            >
        >((acc, request) => {
            if (!request.userId) return acc;

            const normalizedStatusName = request.status.name.trim().toLowerCase();
            const isToDo =
                normalizedStatusName === 'to do' ||
                normalizedStatusName === 'todo';
            const isCompleted =
                normalizedStatusName === 'done' ||
                normalizedStatusName === 'completed';

            if (!acc[request.userId]) {
                acc[request.userId] = {
                    completedCount: 0,
                    toDoCount: 0,
                    inProgressCount: 0,
                };
            }

            if (isToDo) {
                acc[request.userId].toDoCount += 1;
            } else if (isCompleted) {
                acc[request.userId].completedCount += 1;
            } else {
                acc[request.userId].inProgressCount += 1;
            }

            return acc;
        }, {});

        return {
            teamId: team.id,
            teamName: team.name,
            users: team.users.map((user) => ({
                ...user,
                completedCount:
                    requestStatsByUser[user.id]?.completedCount ?? 0,
                toDoCount: requestStatsByUser[user.id]?.toDoCount ?? 0,
                inProgressCount:
                    requestStatsByUser[user.id]?.inProgressCount ?? 0,
            })),
        };
    }
}
