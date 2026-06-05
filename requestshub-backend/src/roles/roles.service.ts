import {
    BadRequestException,
    ConflictException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { RolesManagementFilterDto } from './dto/roles-management-filter.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AUDIT_ACTIONS } from '../audit-log/audit-actions.constants';

const CLIENT_ROLE_NAME = 'CLIENT';

@Injectable()
export class RolesService {
    constructor(
        private prisma: PrismaService,
        private auditLogService: AuditLogService,
    ) {}

    async getRoles(excludeClient = true) {
        try {
            return this.prisma.role.findMany({
                where: excludeClient
                    ? {
                          roleName: {
                              not: CLIENT_ROLE_NAME,
                          },
                      }
                    : {},
                orderBy: { roleName: 'asc' },
            });
        } catch (error: any) {
            throw new InternalServerErrorException(
                error.message || 'An error has occured',
            );
        }
    }

    async getRolesManagement(query: RolesManagementFilterDto) {
        const pageNumber = Number(query.pageNumber) || 1;
        const pageSize = Number(query.pageSize) || 10;
        const search = query.search?.trim();
        const sortDirection = query.sortDirection || 'asc';

        const andFilters: Prisma.RoleWhereInput[] = [];

        if (query.roleName) {
            andFilters.push({
                roleName: query.roleName,
            });
        }

        if (search) {
            const orFilters: Prisma.RoleWhereInput[] = [
                {
                    roleName: {
                        contains: search,
                        mode: Prisma.QueryMode.insensitive,
                    },
                },
            ];

            const searchId = Number(search);
            if (!Number.isNaN(searchId)) {
                orFilters.push({ id: searchId });
            }

            andFilters.push({ OR: orFilters });
        }

        const where: Prisma.RoleWhereInput =
            andFilters.length > 0 ? { AND: andFilters } : {};

        try {
            const roles = await this.prisma.role.findMany({
                where,
                orderBy: { id: sortDirection },
                include: {
                    permissions: {
                        select: {
                            id: true,
                            name: true,
                        },
                        orderBy: { name: 'asc' },
                    },
                },
                skip: (pageNumber - 1) * pageSize,
                take: pageSize,
            });

            const total = await this.prisma.role.count({ where });

            return {
                roles,
                total,
                pageNumber,
                pageSize,
                hasNextPage: pageNumber * pageSize < total,
            };
        } catch (error: any) {
            throw new InternalServerErrorException(
                error.message || 'An error has occured',
            );
        }
    }

    async createRole(body: CreateRoleDto, actorId?: number) {
        const roleName = body.roleName.trim().toUpperCase();
        const permissionIds = Array.from(new Set(body.permissionIds));

        try {
            const existingRole = await this.prisma.role.findFirst({
                where: {
                    roleName: {
                        equals: roleName,
                        mode: Prisma.QueryMode.insensitive,
                    },
                },
                select: { id: true },
            });

            if (existingRole) {
                throw new ConflictException('Role name already exists');
            }

            const existingPermissions = await this.prisma.permission.findMany({
                where: { id: { in: permissionIds } },
                select: { id: true },
            });

            const existingPermissionIds = new Set(
                existingPermissions.map((permission) => permission.id),
            );
            const missingPermissionIds = permissionIds.filter(
                (id) => !existingPermissionIds.has(id),
            );

            if (missingPermissionIds.length > 0) {
                throw new BadRequestException(
                    `Invalid permission IDs: ${missingPermissionIds.join(', ')}`,
                );
            }

            const role = await this.prisma.role.create({
                data: {
                    roleName,
                    permissions: {
                        connect: permissionIds.map((id) => ({ id })),
                    },
                },
                include: {
                    permissions: {
                        select: { id: true, name: true },
                        orderBy: { name: 'asc' },
                    },
                },
            });

            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.ROLE_CREATED,
                itemType: 'ROLE',
                itemId: role.id,
                itemLabel: role.roleName,
            });

            return {
                ...role,
                permissionNames: role.permissions.map(
                    (permission) => permission.name,
                ),
            };
        } catch (error: any) {
            if (
                error instanceof ConflictException ||
                error instanceof BadRequestException
            ) {
                throw error;
            }

            throw new InternalServerErrorException(
                error.message || 'An error has occured',
            );
        }
    }

    async updateRole(id: number, body: UpdateRoleDto, actorId?: number) {
        const roleName = body.roleName?.trim().toUpperCase();
        const permissionIds = body.permissionIds
            ? Array.from(new Set(body.permissionIds))
            : undefined;

        if (!roleName && !permissionIds) {
            throw new BadRequestException(
                'At least one of roleName or permissionIds is required',
            );
        }

        try {
            const roleExists = await this.prisma.role.findUnique({
                where: { id },
                select: { id: true },
            });

            if (!roleExists) {
                throw new NotFoundException('Role not found');
            }

            if (roleName) {
                const existingRole = await this.prisma.role.findFirst({
                    where: {
                        id: { not: id },
                        roleName: {
                            equals: roleName,
                            mode: Prisma.QueryMode.insensitive,
                        },
                    },
                    select: { id: true },
                });

                if (existingRole) {
                    throw new ConflictException('Role name already exists');
                }
            }

            if (permissionIds) {
                const existingPermissions =
                    await this.prisma.permission.findMany({
                        where: { id: { in: permissionIds } },
                        select: { id: true },
                    });

                const existingPermissionIds = new Set(
                    existingPermissions.map((permission) => permission.id),
                );
                const missingPermissionIds = permissionIds.filter(
                    (permissionId) =>
                        !existingPermissionIds.has(permissionId),
                );

                if (missingPermissionIds.length > 0) {
                    throw new BadRequestException(
                        `Invalid permission IDs: ${missingPermissionIds.join(', ')}`,
                    );
                }
            }

            const updatedRole = await this.prisma.role.update({
                where: { id },
                data: {
                    ...(roleName ? { roleName } : {}),
                    ...(permissionIds
                        ? {
                              permissions: {
                                  set: permissionIds.map((permissionId) => ({
                                      id: permissionId,
                                  })),
                              },
                          }
                        : {}),
                },
                include: {
                    permissions: {
                        select: { id: true, name: true },
                        orderBy: { name: 'asc' },
                    },
                },
            });

            await this.auditLogService.log({
                actorId,
                action: AUDIT_ACTIONS.ROLE_UPDATED,
                itemType: 'ROLE',
                itemId: updatedRole.id,
                itemLabel: updatedRole.roleName,
            });

            return {
                ...updatedRole,
                permissionNames: updatedRole.permissions.map(
                    (permission) => permission.name,
                ),
            };
        } catch (error: any) {
            if (
                error instanceof ConflictException ||
                error instanceof BadRequestException ||
                error instanceof NotFoundException
            ) {
                throw error;
            }

            throw new InternalServerErrorException(
                error.message || 'An error has occured',
            );
        }
    }
}
