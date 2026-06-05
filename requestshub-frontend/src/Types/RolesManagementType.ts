export type RoleManagementItem = {
    id: number;
    roleName: string;
    permissions?: { id: number; name: string }[];
};

export type RolesManagementResponse = {
    roles: RoleManagementItem[];
    total: number;
    pageNumber: number;
    pageSize: number;
    hasNextPage: boolean;
};

export type RolesManagementQuery = {
    search?: string;
    roleName?: string;
    sortDirection?: 'asc' | 'desc';
    pageNumber?: number;
    pageSize?: number;
};
