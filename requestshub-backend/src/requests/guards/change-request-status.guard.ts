import {
    BadRequestException,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PermissionsService } from '../../permissions/permissions.service';
import { MANAGEMENT_PERMISSIONS } from '../../permissions/permission.constants';
import type { AuthenticatedRequest } from '../../auth/types/authenticated-request.type';

export type ChangeRequestStatusContext = {
    actor: {
        id: number;
        name: string;
        role: { permissions: { id: number; name: string }[] } | null;
        teams: { id: number }[];
    };
    request: {
        id: number;
        statusId: number;
        status: { name: string };
        client: { id: number; teamId: number | null; userId: number };
    };
};

type ChangeRequestStatusRequest = AuthenticatedRequest & {
    body: {
        requestId?: number;
        statusId?: number;
    };
    changeRequestStatusContext?: ChangeRequestStatusContext;
};

@Injectable()
export class ChangeRequestStatusGuard implements CanActivate {
    constructor(
        private readonly prisma: PrismaService,
        private readonly permissionsService: PermissionsService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request =
            context.switchToHttp().getRequest<ChangeRequestStatusRequest>();
        const userId = request?.payload?.userId;

        if (!userId) {
            throw new BadRequestException('Invalid user');
        }

        const requestId = Number(request.body?.requestId);
        if (!Number.isInteger(requestId) || requestId <= 0) {
            throw new BadRequestException('Invalid request id');
        }

        const [actor, targetRequest] = await Promise.all([
            this.prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    name: true,
                    role: {
                        select: {
                            permissions: {
                                select: { id: true, name: true },
                            },
                        },
                    },
                    teams: { select: { id: true } },
                },
            }),
            this.prisma.request.findUnique({
                where: { id: requestId },
                select: {
                    id: true,
                    statusId: true,
                    status: { select: { name: true } },
                    client: {
                        select: { id: true, teamId: true, userId: true },
                    },
                },
            }),
        ]);

        if (!actor) {
            throw new BadRequestException('User not found');
        }

        if (!targetRequest) {
            throw new BadRequestException('Request not found');
        }

        if (!targetRequest.client.teamId) {
            throw new BadRequestException('Request has no assigned team');
        }

        const permissionSet = this.permissionsService.toPermissionSet(
            actor.role?.permissions.map((permission) => permission.name) ?? [],
        );
        const hasManagementAccess = this.permissionsService.hasAnyPermission(
            permissionSet,
            MANAGEMENT_PERMISSIONS,
        );
        const isSameTeam = actor.teams.some(
            (team) => team.id === targetRequest.client.teamId,
        );

        if (!hasManagementAccess && !isSameTeam) {
            throw new ForbiddenException(
                'You are not authorized to change to this status',
            );
        }

        request.changeRequestStatusContext = {
            actor,
            request: targetRequest,
        };

        return true;
    }
}
