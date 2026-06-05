import { useQuery } from '@tanstack/react-query';
import { getTeamUsers } from '../../api/teams/teams.api';

export function useGetTeamUsers(id?: number) {
    return useQuery({
        queryKey: ['team-users-view', id],
        queryFn: () => getTeamUsers(id as number),
        enabled: Boolean(id),
        staleTime: 90_000,
        retry: false,
    });
}
