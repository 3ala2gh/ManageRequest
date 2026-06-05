import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PermissionsService {
    private readonly userPermissionsCache = new Map<
        number,
        { permissionNames: string[]; expiresAt: number }
    >();
    private readonly USER_PERMISSIONS_TTL_MS = 30_000;

    constructor(private prisma: PrismaService) {}

    toPermissionSet(permissionNames: string[]): Set<string> {
        return new Set(permissionNames);
    }

    hasPermission(permissionSet: Set<string>, permission: string): boolean {
        return permissionSet.has(permission);
    }

    hasAnyPermission(
        permissionSet: Set<string>,
        permissions: string[],
    ): boolean {
        return permissions.some((permission) => permissionSet.has(permission));
    }

    async getAllPermissions() {
        return this.prisma.permission.findMany({
            select: {
                id: true,
                name: true,
            },
            orderBy: { name: 'asc' },
        });
    }

    async getUserPermissionNames(id: number): Promise<string[]> {
        const cached = this.userPermissionsCache.get(id);
        if (cached && cached.expiresAt > Date.now()) {
            return cached.permissionNames;
        }

        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                role: {
                    select: {
                        permissions: {
                            select: { name: true },
                        },
                    },
                },
            },
        });

        if (!user?.role) {
            this.userPermissionsCache.set(id, {
                permissionNames: [],
                expiresAt: Date.now() + this.USER_PERMISSIONS_TTL_MS,
            });
            return [];
        }

        const permissionNames = user.role.permissions.map(
            (permission) => permission.name,
        );

        this.userPermissionsCache.set(id, {
            permissionNames,
            expiresAt: Date.now() + this.USER_PERMISSIONS_TTL_MS,
        });

        return permissionNames;
    }

    async userHasPermission(id: number, permission: string): Promise<boolean> {
        const permissionNames = await this.getUserPermissionNames(id);
        return permissionNames.includes(permission);
    }

    async userHasAnyPermission(
        id: number,
        permissions: string[],
    ): Promise<boolean> {
        if (permissions.length === 0) {
            return true;
        }

        const permissionNames = await this.getUserPermissionNames(id);
        const permissionSet = new Set(permissionNames);
        return permissions.some((permission) => permissionSet.has(permission));
    }
}
