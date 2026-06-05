import { useQuery } from '@tanstack/react-query';
import { getAllPermissions } from '../api/roles/roles';
import { PermissionItem } from '../Types/PermissionType';

export function useAllPermissions() {
    return useQuery<PermissionItem[]>({
        queryKey: ['all-permissions'],
        queryFn: getAllPermissions,
        retry: false,
    });
}
