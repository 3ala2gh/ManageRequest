import { api } from '../../config/axios.config';
import { RolesManagementQuery, RolesManagementResponse } from '../../Types/RolesManagementType';
import { PermissionItem } from '../../Types/PermissionType';

type ApiErrorResponse = {
    response?: {
        status?: number;
        data?: {
            message?: string | string[];
        };
    };
};

const getErrorStatus = (error: unknown) =>
    (error as ApiErrorResponse)?.response?.status;

const getErrorMessage = (error: unknown) => {
    const message = (error as ApiErrorResponse)?.response?.data?.message;

    if (Array.isArray(message)) {
        return message.join(', ');
    }

    return typeof message === 'string' ? message : undefined;
};

export type GetRolesOptions = {
    excludeClient?: boolean;
};

export async function getRoles(options?: GetRolesOptions) {
    const res = await api.get('/roles', {
        params: {
            excludeClient: options?.excludeClient ?? true,
        },
    });
    return Array.isArray(res.data) ? res.data : [];
}

export type CreateRolePayload = {
    roleName: string;
    permissionIds: number[];
};

export type UpdateRolePayload = {
    id: number;
    roleName?: string;
    permissionIds?: number[];
};

export async function getAllPermissions(): Promise<PermissionItem[]> {
    try {
        const res = await api.get('/permissions/all', {
            withCredentials: true,
        });

        return Array.isArray(res.data) ? res.data : [];
    } catch (error: unknown) {
        const status = getErrorStatus(error);
        if (status !== 404) {
            throw error;
        }

        const rolesRes = await api.get('/roles/management', {
            withCredentials: true,
            params: {
                pageNumber: 1,
                pageSize: 200,
            },
        });

        const roles = Array.isArray(rolesRes.data?.roles)
            ? rolesRes.data.roles
            : [];
        const map = new Map<number, PermissionItem>();

        roles.forEach(
            (role: { permissions?: { id: number; name: string }[] }) => {
                (role.permissions ?? []).forEach((permission) => {
                    map.set(permission.id, permission);
                });
            },
        );

        return Array.from(map.values()).sort((a, b) =>
            a.name.localeCompare(b.name),
        );
    }
}

export async function createRole(payload: CreateRolePayload) {
    try {
        const res = await api.post('/roles', payload, {
            withCredentials: true,
        });

        return res.data;
    } catch (error: unknown) {
        const message = getErrorMessage(error);
        throw new Error(message || 'Failed to create role');
    }
}

export async function updateRole({ id, ...payload }: UpdateRolePayload) {
    try {
        const res = await api.patch(`/roles/${id}`, payload, {
            withCredentials: true,
        });

        return res.data;
    } catch (error: unknown) {
        const message = getErrorMessage(error);
        throw new Error(message || 'Failed to update role');
    }
}

export async function getRolesManagement(
    query: RolesManagementQuery,
): Promise<RolesManagementResponse> {
    const params = {
        search: query.search,
        roleName: query.roleName,
        sortDirection: query.sortDirection,
        pageNumber: query.pageNumber,
        pageSize: query.pageSize,
    };

    const res = await api.get('/roles/management', {
        withCredentials: true,
        params,
    });

    if (Array.isArray(res.data)) {
        const roles = res.data;
        return {
            roles,
            total: roles.length,
            pageNumber: query.pageNumber ?? 1,
            pageSize: query.pageSize ?? (roles.length || 10),
            hasNextPage: false,
        };
    }

    if (Array.isArray(res.data?.roles)) {
        return res.data;
    }

    return {
        roles: [],
        total: 0,
        pageNumber: query.pageNumber ?? 1,
        pageSize: query.pageSize ?? 10,
        hasNextPage: false,
    };
}
