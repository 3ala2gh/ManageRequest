import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { PermissionsGuard } from './permissions.guard';
import { AuthGuard } from '../auth/auth.guard';

export const REQUIRED_PERMISSIONS = 'required_permissions';

export const HasPermission = (...permissions: string[]) =>
    applyDecorators(
        SetMetadata(REQUIRED_PERMISSIONS, permissions),
        UseGuards(AuthGuard, PermissionsGuard),
    );

// Backward-compatible alias while migrating old imports/usages.
export const HasRole = (...roles: string[]) => HasPermission(...roles);
