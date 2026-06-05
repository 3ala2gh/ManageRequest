import { useQuery } from '@tanstack/react-query';
import { getRolesManagement } from '../api/roles/roles';
import {
    RolesManagementQuery,
    RolesManagementResponse,
} from '../Types/RolesManagementType';

export const useRolesManagement = (query: RolesManagementQuery) => {
    return useQuery<RolesManagementResponse>({
        queryKey: ['roles-management', query],
        queryFn: () => getRolesManagement(query),
    });
};
