import { useQuery } from '@tanstack/react-query';
import { getTeamsManagement } from '../api/teams/teams.api';
import {
    TeamsManagementQuery,
    TeamsManagementResponse,
} from '../Types/Teams Management/TeamsManagementResponseType';

export const useTeamsManagement = (query: TeamsManagementQuery) => {
    return useQuery<TeamsManagementResponse>({
        queryKey: ['teams-management', query],
        queryFn: () => getTeamsManagement(query),
        staleTime: 90_000,
        placeholderData: (previousData) => previousData,
    });
};
