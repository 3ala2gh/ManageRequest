import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionsService } from './permissions.service';
import { REQUIRED_PERMISSIONS } from './permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(
        private readonly permissionsService: PermissionsService,
        private readonly reflector: Reflector,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requestedPermissions =
            this.reflector.getAllAndOverride<string[]>(
                REQUIRED_PERMISSIONS,
                [context.getHandler(), context.getClass()],
            ) ?? [];

        if (requestedPermissions.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const userId = request?.payload?.userId;

        if (!userId) {
            return false;
        }

        return this.permissionsService.userHasAnyPermission(
            userId,
            requestedPermissions,
        );
    }
}
