import { useQuery } from '@tanstack/react-query';
import { getTeams } from '../../api/teams/teams.api';
import { Team } from '../../Types/TeamType';

export function UseGetTeam() {
    const { data: teamOtions = [] } = useQuery<Team[]>({
        queryKey: ['user-teams'],
        queryFn: getTeams,
        retry: false,
    });
    return { teamOtions };
}
