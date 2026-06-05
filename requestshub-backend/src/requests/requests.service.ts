import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { CreateRequestDto } from './dto/create-request.dto';
import { PrismaService } from '../prisma/prisma.service';
import { RequestFilteringDto } from './dto/request-filtering.dto';
import { RequestDashboardFilteringDto } from './dto/request-dashboard-filtering.dto';
import { Prisma } from '../generated/prisma/client';
import { IsALLRequestDone } from '../generated/prisma/client';
import { MailService } from '../mail/mail.service';
import { PermissionsService } from '../permissions/permissions.service';
import {
    MANAGEMENT_PERMISSIONS,
    PERMISSIONS,
} from '../permissions/permission.constants';
import { RequestsGateway } from './requests.gateway';
import type { ChangeRequestStatusContext } from './guards/change-request-status.guard';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AUDIT_ACTIONS } from '../audit-log/audit-actions.constants';
import { OpenAiService } from '../open-ai/open-ai.service';
import { sanitizeRichText } from './utils/sanitize-rich-text';
import { SendSummaryEmailHelper } from '../Helper/sendSummaryEmail';

@Injectable()
export class RequestsService {
    constructor(
        private prisma: PrismaService,
        private mailService: MailService,
        private auditLogService: AuditLogService,
        private openAiService: OpenAiService,
        private permissionsService: PermissionsService,
        private readonly requestsGateway: RequestsGateway,
        private readonly sendSummaryEmailHelper: SendSummaryEmailHelper,
    ) {}

    async getRequestStatuses() {
        return this.prisma.requestStatus.findMany({
            orderBy: { id: 'asc' },
        });
    }

    async getRequestById(requestId: number, userId: number) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                role: {
                    select: {
                        permissions: { select: { name: true } },
                    },
                },
                teams: { select: { id: true } },
            },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            include: {
                status: true,
                history: {
                    include: {
                        fromStatus: { select: { id: true, name: true } },
                        toStatus: { select: { id: true, name: true } },
                        changedByUser: {
                            select: {
                                id: true,
                                name: true,
                                role: { select: { roleName: true } },
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                },
                notes: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                role: { select: { roleName: true } },
                            },
                        },
                        mentions: {
                            include: {
                                mentionedUser: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                },
                pages: { select: { id: true, pageName: true } },
                client: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                        team: {
                            include: {
                                users: { select: { id: true, name: true } },
                            },
                        },
                    },
                },
            },
        });

        if (!request) {
            throw new BadRequestException('Request not found');
        }

        const permissionSet = this.permissionsService.toPermissionSet(
            user.role?.permissions.map((permission) => permission.name) ?? [],
        );

        const canViewClientDashboard = this.permissionsService.hasPermission(
            permissionSet,
            PERMISSIONS.VIEW_CLIENT_DASHBOARD,
        );
        const canViewRequestDashboard = this.permissionsService.hasPermission(
            permissionSet,
            PERMISSIONS.VIEW_REQUEST_DASHBOARD,
        );

        if (!canViewClientDashboard && !canViewRequestDashboard) {
            throw new ForbiddenException(
                'You are not authorized to view this request',
            );
        }

        if (canViewClientDashboard && !canViewRequestDashboard) {
            if (request.client.userId !== user.id) {
                throw new ForbiddenException(
                    'You are not authorized to view this request',
                );
            }

            return request;
        }

        const hasManagementAccess = this.permissionsService.hasAnyPermission(
            permissionSet,
            MANAGEMENT_PERMISSIONS,
        );

        if (!hasManagementAccess) {
            const requestTeamId = request.client.teamId;
            if (!requestTeamId) {
                throw new ForbiddenException(
                    'You are not authorized to view this request',
                );
            }

            const isSameTeam = user.teams.some((t) => t.id === requestTeamId);
            if (!isSameTeam) {
                throw new ForbiddenException(
                    'You are not authorized to view this request',
                );
            }
        }

        return request;
    }

    async addRequestNote(
        requestId: number,
        userId: number,
        note: string,
        mentionedUserIds: number[] = [],
    ) {
        if (!note.trim()) {
            throw new BadRequestException('Note cannot be empty');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                role: {
                    select: {
                        permissions: { select: { name: true } },
                    },
                },
                teams: { select: { id: true } },
            },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            include: {
                client: {
                    select: { teamId: true, userId: true, projectName: true },
                },
            },
        });

        if (!request) {
            throw new BadRequestException('Request not found');
        }

        const permissionSet = this.permissionsService.toPermissionSet(
            user.role?.permissions.map((permission) => permission.name) ?? [],
        );

        if (
            !this.permissionsService.hasPermission(
                permissionSet,
                PERMISSIONS.VIEW_REQUEST_DASHBOARD,
            )
        ) {
            throw new ForbiddenException(
                'You are not authorized to add a note for this request',
            );
        }

        const hasManagementAccess = this.permissionsService.hasAnyPermission(
            permissionSet,
            MANAGEMENT_PERMISSIONS,
        );

        if (!hasManagementAccess) {
            const isSameTeam =
                request.client.teamId !== null &&
                user.teams.some((team) => team.id === request.client.teamId);

            if (!isSameTeam) {
                throw new ForbiddenException(
                    'You are not authorized to add a note for this request',
                );
            }
        }

        const mentionCandidateIds = Array.from(
            new Set(
                (mentionedUserIds ?? []).filter(
                    (id) => Number.isInteger(id) && id > 0 && id !== userId,
                ),
            ),
        );

        const validMentionUserIds: number[] = [];
        let mentionUsersForEmail: {
            id: number;
            name: string;
            email: string;
        }[] = [];

        if (mentionCandidateIds.length > 0) {
            if (!request.client.teamId) {
                throw new BadRequestException(
                    'Cannot mention users: request has no assigned team',
                );
            }

            const mentionUsers = await this.prisma.user.findMany({
                where: {
                    id: { in: mentionCandidateIds },
                    teams: {
                        some: { id: request.client.teamId },
                    },
                },
                select: { id: true, name: true, email: true },
            });

            if (mentionUsers.length !== mentionCandidateIds.length) {
                throw new BadRequestException(
                    'Some mentioned users are not members of this request team',
                );
            }

            validMentionUserIds.push(...mentionUsers.map((u) => u.id));
            mentionUsersForEmail = mentionUsers.filter(
                (u): u is { id: number; name: string; email: string } =>
                    !!u.email,
            );
        }

        const createdNote = await this.prisma.$transaction(async (tx) => {
            const noteRow = await tx.requestNote.create({
                data: {
                    requestId,
                    authorId: userId,
                    note: note.trim(),
                },
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            role: { select: { roleName: true } },
                        },
                    },
                    mentions: {
                        include: {
                            mentionedUser: {
                                select: { id: true, name: true, email: true },
                            },
                        },
                    },
                },
            });

            if (validMentionUserIds.length > 0) {
                await tx.requestNoteMention.createMany({
                    data: validMentionUserIds.map((mentionedId) => ({
                        requestNoteId: noteRow.id,
                        mentionedUserId: mentionedId,
                        mentionedByUserId: userId,
                    })),
                    skipDuplicates: true,
                });

                await tx.notification.createMany({
                    data: validMentionUserIds.map((mentionedId) => ({
                        userId: mentionedId,
                        requestId,
                        teamId: request.client.teamId,
                        changedByUserId: userId,
                        title: 'You were mentioned in a request note',
                        message: `${user.name} mentioned you in request #${requestId}`,
                    })),
                });
            }

            return tx.requestNote.findUniqueOrThrow({
                where: { id: noteRow.id },
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            role: { select: { roleName: true } },
                        },
                    },
                    mentions: {
                        include: {
                            mentionedUser: {
                                select: { id: true, name: true, email: true },
                            },
                        },
                    },
                },
            });
        });

        if (validMentionUserIds.length > 0) {
            this.requestsGateway.emitNotificationToUsers(validMentionUserIds, {
                title: 'You were mentioned in a request note',
                message: `${user.name} mentioned you in request #${requestId}`,
                requestId,
            });

            const notePreview =
                note.trim().length > 180
                    ? `${note.trim().slice(0, 177)}...`
                    : note.trim();

            await Promise.allSettled(
                mentionUsersForEmail.map((mentionedUser) =>
                    this.mailService.sendRequestNoteMentionEmail({
                        to: mentionedUser.email,
                        requestId,
                        requestTitle: request.requestTitle,
                        projectName: request.client.projectName,
                        mentionedUserName: mentionedUser.name,
                        mentionedByName: user.name,
                        notePreview,
                    }),
                ),
            );
        }

        return createdNote;
    }

    async createRequest(
        data: CreateRequestDto,
        attachmentPath?: string | null,
        attachmentOriginalName?: string | null,
        userId?: number,
    ) {
        if (!userId) {
            throw new BadRequestException('Invalid user');
        }

        const client = await this.prisma.client.findUnique({
            where: { userId },
            include: {
                pages: {
                    select: {
                        id: true,
                    },
                },
            },
        });

        if (!client) {
            throw new BadRequestException('Client not found');
        } // Clean Dublicates

        const requestedPageIds = Array.from(
            new Set(
                (data.pages ?? []).filter(
                    (id) => Number.isInteger(id) && id > 0,
                ),
            ),
        );

        const hasOtherSelection = data.hasOther === true;

        if (hasOtherSelection && requestedPageIds.length > 0) {
            throw new BadRequestException(
                'Other cannot be combined with selected pages',
            );
        } // if he didnt choose anything

        if (!hasOtherSelection && requestedPageIds.length === 0) {
            throw new BadRequestException(
                'Select at least one, or choose Other',
            );
        }

        if (client?.isAllRequestDone === 'COMPLETED') {
            await this.prisma.client.update({
                where: { id: client.id },
                data: {
                    isAllRequestDone: 'ACTIVE',
                },
            });
        }

        const sanitizedMoreInformation = sanitizeRichText(data.moreInformation);

        if (hasOtherSelection) {
            return this.prisma.request.create({
                data: {
                    requestType: data.requestType,
                    requestTitle: data.requestTitle.trim(),
                    priority: data.priority,
                    moreInformation: sanitizedMoreInformation,
                    attachment: attachmentPath ?? null,
                    attachmentOriginalName: attachmentOriginalName ?? null,
                    clientId: client.id,
                    statusId: 1, // To DO
                },
            });
        }

        const assignedPageIds = client.pages.map((p) => p.id);

        const invalidPages = requestedPageIds.filter(
            (id) => !assignedPageIds.includes(id),
        );

        if (invalidPages.length > 0) {
            throw new BadRequestException(
                `Invalid pages selected: ${invalidPages.join(', ')}`,
            );
        }

        const pagesToConnect = requestedPageIds.map((id) => ({ id }));

        return this.prisma.request.create({
            data: {
                requestType: data.requestType,
                requestTitle: data.requestTitle.trim(),
                pages: {
                    connect: pagesToConnect,
                },
                priority: data.priority,
                moreInformation: sanitizedMoreInformation,
                attachment: attachmentPath ?? null,
                attachmentOriginalName: attachmentOriginalName ?? null,
                clientId: client.id,
                statusId: 1, // To DO
            },
        });
    }

    async getMyRequests(userId: number, filters: RequestFilteringDto) {
        const search = filters.search?.trim();
        const pageNumber = Number(filters.pageNumber) || 1;
        const pageSize = Number(filters.pageSize) || 10; //pagination

        const orFilters: Prisma.RequestWhereInput[] = [];

        if (search) {
            orFilters.push({
                requestTitle: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                },
            });

            const searchId = Number(search);
            if (!Number.isNaN(searchId)) {
                orFilters.push({ id: searchId });
            }

            orFilters.push({
                pages: {
                    some: {
                        pageName: {
                            contains: search,
                            mode: Prisma.QueryMode.insensitive,
                        },
                    },
                },
            });
        }

        const where: Prisma.RequestWhereInput = {
            client: {
                userId,
            },

            ...(filters.type && {
                requestType: filters.type,
            }),

            ...(filters.priority && {
                priority: filters.priority,
            }),

            ...(orFilters.length > 0 && {
                OR: orFilters,
            }),
        };

        const requests = await this.prisma.request.findMany({
            where,
            include: {
                pages: true,
                status: true,
            },
            orderBy: { id: 'desc' },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
        });

        const total = await this.prisma.request.count({ where }); // بيحسب كم عدد كل النتائج (بدون pagination)

        return {
            requests,
            hasNextPage: pageNumber * pageSize < total,
        };
    }

    async changeRequestStatus(
        requestId: number,
        newStatusId: number,
        actor: ChangeRequestStatusContext['actor'],
        currentRequest: ChangeRequestStatusContext['request'],
    ) {
        const DONE_STATUS_ID = 5;

        const targetStatus = await this.prisma.requestStatus.findUnique({
            where: { id: newStatusId },
            select: { id: true, name: true },
        });

        if (!targetStatus) {
            throw new BadRequestException('target status not found');
        }

        if (currentRequest.statusId === newStatusId) {
            throw new BadRequestException(
                'Request is already in the target status',
            );
        }

        const transition = await this.prisma.requestStatusTransition.findFirst({
            where: {
                fromStatusId: currentRequest.statusId,
                toStatusId: newStatusId,
            },
            select: {
                permissionId: true,
            },
        });

        if (!transition) {
            throw new BadRequestException(
                `You have no valid transition from "${currentRequest.status.name}" to "${targetStatus.name}"`,
            );
        }

        const userPermissionIds = new Set(
            actor.role?.permissions.map((permission) => permission.id) ?? [],
        );

        if (
            transition.permissionId &&
            !userPermissionIds.has(transition.permissionId)
        ) {
            throw new ForbiddenException(
                `You have no valid transition from "${currentRequest.status.name}" to "${targetStatus.name}"`,
            );
        }

        const [teamUsers, adminUser] = await Promise.all([
            this.prisma.user.findMany({
                where: {
                    teams: {
                        some: {
                            id: currentRequest.client.teamId!,
                        },
                    },
                    role: {
                        permissions: {
                            some: {
                                name: PERMISSIONS.VIEW_REQUEST_DASHBOARD,
                            },
                        },
                    },
                    id: {
                        notIn: [currentRequest.client.userId],
                    },
                },
                select: {
                    id: true,
                },
            }),
            this.prisma.user.findMany({
                where: {
                    role: { roleName: 'SUPER_ADMIN' },
                },
                select: { id: true },
            }),
        ]);

        const teamUserIds = teamUsers.map((teamUser) => teamUser.id);
        const teamRecipientIds = Array.from(
            new Set(teamUserIds.filter((id) => id !== actor.id)),
        );

        const updatedRequest = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.request.update({
                where: { id: requestId },
                data: {
                    statusId: newStatusId,
                },
                include: {
                    status: true,
                    client: {
                        select: { id: true, projectName: true, teamId: true },
                    },
                },
            });

            await tx.requestStatusHistory.create({
                data: {
                    requestId: currentRequest.id,
                    fromStatusId: currentRequest.statusId,
                    toStatusId: newStatusId,
                    changedByUserId: actor.id,
                },
            });

            const hasAnyNotDoneRequest = await tx.request.findFirst({
                where: {
                    clientId: currentRequest.client.id,
                    statusId: { not: DONE_STATUS_ID },
                },
                select: { id: true },
            });

            await tx.client.update({
                where: { id: currentRequest.client.id },
                data: {
                    isAllRequestDone: hasAnyNotDoneRequest
                        ? IsALLRequestDone.ACTIVE
                        : IsALLRequestDone.COMPLETED,
                },
            });

            if (teamRecipientIds.length > 0) {
                await tx.notification.createMany({
                    data: teamRecipientIds.map((recipientId) => ({
                        userId: recipientId,
                        requestId: currentRequest.id,
                        teamId: currentRequest.client.teamId,
                        changedByUserId: actor.id,
                        title: 'Request status changed',
                        message: `Request moved from "${currentRequest.status.name}" to "${targetStatus.name}" by "${actor.name}"`,
                    })),
                });
            }

            return updated;
        });

        const statusSocketRecipientIds = Array.from(
            new Set([
                ...teamUserIds,
                ...adminUser.map((admin) => admin.id),
                currentRequest.client.userId,
            ]),
        );

        this.requestsGateway.emitRequestStatusChangedToUsers(
            statusSocketRecipientIds,
            {
                requestId: updatedRequest.id,
                statusId: updatedRequest.statusId,
                statusName: updatedRequest.status.name,
                clientId: updatedRequest.client.id,
                teamId: updatedRequest.client.teamId!,
                changedByUserId: actor.id,
            },
        );

        this.requestsGateway.emitNotificationToUsers(teamRecipientIds, {
            title: 'Request status changed',
            message: `Request moved to ${updatedRequest.status.name} by ${actor.name}`,
            requestId: updatedRequest.id,
        });

        if (targetStatus.name.toLowerCase() === 'done') {
            void this.sendSummaryEmailHelper
                .sendCompletedRequestSummaryEmail(updatedRequest.id)
                .catch((error: unknown) => {
                    console.error(
                        `Failed to send completion summary for request #${updatedRequest.id}`,
                        error,
                    );
                });
        }

        return {
            message: 'Request status updated successfully',
            request: updatedRequest,
        };
    }

    async getUserRequests(
        userId: number,
        filters: RequestDashboardFilteringDto,
    ) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                role: {
                    include: {
                        permissions: {
                            select: { name: true },
                        },
                    },
                },
                teams: { select: { id: true } },
            },
        });
        if (!user) throw new NotFoundException('user not found ');
        const permissionSet = this.permissionsService.toPermissionSet(
            user.role.permissions.map((permission) => permission.name),
        );
        const hasManagementAccess = this.permissionsService.hasAnyPermission(
            permissionSet,
            MANAGEMENT_PERMISSIONS,
        );
        const teamIds = user.teams.map((t) => t.id);
        const search = filters.search?.trim();
        const pageNumber = Number(filters.pageNumber) || 1;
        const pageSize = Number(filters.pageSize) || 20;

        const andFilters: Prisma.RequestWhereInput[] = [];

        if (!hasManagementAccess) {
            andFilters.push({
                client: {
                    teamId: { in: teamIds },
                },
            });
        }

        if (filters.type) {
            andFilters.push({
                requestType: filters.type,
            });
        }

        if (filters.priority) {
            andFilters.push({
                priority: filters.priority,
            });
        }

        if (search) {
            const orFilters: Prisma.RequestWhereInput[] = [
                {
                    requestTitle: {
                        contains: search,
                        mode: Prisma.QueryMode.insensitive,
                    },
                },
                {
                    moreInformation: {
                        contains: search,
                        mode: Prisma.QueryMode.insensitive,
                    },
                },
                {
                    client: {
                        projectName: {
                            contains: search,
                            mode: Prisma.QueryMode.insensitive,
                        },
                    },
                },
            ];

            const searchId = Number(search);
            if (!Number.isNaN(searchId)) {
                orFilters.push({ id: searchId });
            }

            andFilters.push({
                OR: orFilters,
            });
        }

        const where: Prisma.RequestWhereInput =
            andFilters.length > 0 ? { AND: andFilters } : {};

        const requests = await this.prisma.request.findMany({
            where,
            include: {
                pages: true,
                status: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                client: {
                    select: {
                        id: true,
                        projectName: true,
                        teamId: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: { id: filters.sortDirection === 'asc' ? 'asc' : 'desc' },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
        });

        const statusCounts = await this.prisma.request.groupBy({
            by: ['statusId'],
            where,
            _count: {
                _all: true,
            },
        });

        const total = await this.prisma.request.count({ where });

        return {
            requests,
            statusCounts: statusCounts.map((item) => ({
                statusId: item.statusId,
                count: item._count._all,
            })),
            hasNextPage: pageNumber * pageSize < total,
        };
    }

    async sendReminder(requestId: number, userId: number) {
        const actor = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                role: {
                    include: {
                        permissions: {
                            select: { name: true },
                        },
                    },
                },
                teams: { select: { id: true } },
            },
        });

        if (!actor) {
            throw new BadRequestException('User not found');
        }

        const permissionSet = this.permissionsService.toPermissionSet(
            actor.role.permissions.map((permission) => permission.name),
        );

        if (
            !this.permissionsService.hasPermission(
                permissionSet,
                PERMISSIONS.VIEW_REQUEST_DASHBOARD,
            )
        ) {
            throw new ForbiddenException(
                'You are not authorized to send reminders',
            );
        }

        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            include: {
                status: { select: { id: true, name: true } },
                client: {
                    select: {
                        id: true,
                        userId: true, // لاستثناء الكلاينت
                        projectName: true,
                        teamId: true,
                        team: {
                            select: {
                                id: true,
                                name: true,
                                users: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        if (!request.client.teamId || !request.client.team) {
            throw new BadRequestException('Request has no assigned team');
        }

        const hasManagementAccess = this.permissionsService.hasAnyPermission(
            permissionSet,
            MANAGEMENT_PERMISSIONS,
        );
        const isSameTeam =
            request.client.teamId !== null &&
            actor.teams.some((t) => t.id === request.client.teamId);

        if (!hasManagementAccess && !isSameTeam) {
            throw new ForbiddenException(
                'You are not authorized to send reminder for this request',
            );
        }

        // فقط users التيم - بدون الكلاينت
        const recipients = request.client.team.users
            .filter((u) => !!u.email)
            .filter((u) => u.id !== request.client.userId)
            .filter((u) => u.id !== actor.id); //dont send it to your self
        if (recipients.length === 0) {
            throw new BadRequestException(
                'No team users found to receive reminder',
            );
        }

        await Promise.all(
            recipients.map((u) =>
                this.mailService.sendRequestReminderEmail({
                    to: u.email,
                    requestId: request.id,
                    requestTitle: request.requestTitle,

                    teamName: request.client.team?.name ?? null,
                    senderName: actor.name,
                }),
            ),
        );

        return {
            message: 'Reminder sent successfully',
            recipientsCount: recipients.length,
            requestId: request.id,
        };
    }

    async assignRequestUser(
        requestId: number,
        assigneeUserId: number,
        actorUserId: number,
    ) {
        const actor = await this.prisma.user.findUnique({
            where: { id: actorUserId },
            select: {
                id: true,
                name: true,
                role: {
                    select: {
                        permissions: {
                            select: { name: true },
                        },
                    },
                },
                teams: { select: { id: true } },
            },
        });

        if (!actor) {
            throw new BadRequestException('User not found');
        }

        const permissionSet = this.permissionsService.toPermissionSet(
            actor.role.permissions.map((permission) => permission.name),
        );
        if (
            !this.permissionsService.hasPermission(
                permissionSet,
                PERMISSIONS.ASSIGN_USER_TO_REQUEST,
            )
        ) {
            throw new ForbiddenException(
                'You are not authorized to assign users to requests',
            );
        }

        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            select: {
                id: true,
                userId: true,
                requestTitle: true,
                client: {
                    select: {
                        teamId: true,
                        projectName: true,
                    },
                },
            },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        if (!request.client.teamId) {
            throw new BadRequestException('Request has no assigned team');
        }

        const hasManagementAccess = this.permissionsService.hasAnyPermission(
            permissionSet,
            MANAGEMENT_PERMISSIONS,
        );
        const isActorInSameTeam = actor.teams.some(
            (team) => team.id === request.client.teamId,
        );

        if (!hasManagementAccess && !isActorInSameTeam) {
            throw new ForbiddenException(
                'You are not authorized to assign this request',
            );
        }

        const assignee = await this.prisma.user.findUnique({
            where: { id: assigneeUserId },
            select: {
                id: true,
                name: true,
                email: true,
                teams: { select: { id: true } },
                role: { select: { id: true, roleName: true } },
            },
        });

        if (!assignee) {
            throw new NotFoundException('Assignee user not found');
        }

        const isAssigneeInSameTeam = assignee.teams.some(
            (team) => team.id === request.client.teamId,
        );
        if (!isAssigneeInSameTeam) {
            throw new BadRequestException(
                'Selected user is not a member of the request team',
            );
        }

        if (request.userId === assignee.id) {
            throw new BadRequestException(
                'User is already Assigned to this request',
            );
        }

        const updatedRequest = await this.prisma.request.update({
            where: { id: requestId },
            data: {
                userId: assignee.id,
            },
            include: {
                status: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                client: {
                    select: {
                        id: true,
                        teamId: true,
                        projectName: true,
                    },
                },
                user: {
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
                },
            },
        });

        const isAssigneeChanged = request.userId !== assignee.id;
        const isSelfAssignment = actor.id === assignee.id;
        if (isAssigneeChanged && !isSelfAssignment && assignee.email) {
            await this.mailService.sendRequestAssignedEmail({
                to: assignee.email,
                requestId: request.id,
                requestTitle: request.requestTitle,
                projectName: request.client.projectName,
                assigneeName: assignee.name,
                assignedByName: actor.name,
            });
        }

        await this.auditLogService.log({
            actorId: actorUserId,
            action: AUDIT_ACTIONS.ASSIGN_USER_TO_REQUEST,
            itemType: 'REQUEST',
            itemId: updatedRequest.id,
            itemLabel: `${updatedRequest.requestTitle} -> ${assignee.name}`,
        });

        return {
            message: 'Request assigned successfully',
            request: updatedRequest,
        };
    }
}
