import { api } from '../../config/axios.config';
import {
    TeamsManagementQuery,
    TeamsManagementResponse,
    TeamUser,
} from '../../Types/Teams Management/TeamsManagementResponseType';

export const getTeams = async () => {
    const res = await api.get('/teams/all-teams', {
        withCredentials: true,
    });
    if (Array.isArray(res.data)) {
        return res.data;
    }
    return res.data?.teams ?? [];
};

export const getTeamsManagement = async (
    query: TeamsManagementQuery,
): Promise<TeamsManagementResponse> => {
    const res = await api.get('/teams/all-teams', {
        withCredentials: true,
        params: query,
    });
    if (Array.isArray(res.data)) {
        const teams = res.data;
        return {
            teams,
            total: teams.length,
            pageNumber: query.pageNumber ?? 1,
            pageSize: query.pageSize ?? (teams.length || 10),
            hasNextPage: false,
            filters: {
                colors: Array.from(
                    new Set(teams.map((team: { color: string }) => team.color)),
                ),
                icons: Array.from(
                    new Set(teams.map((team: { icon: string }) => team.icon)),
                ),
            },
        };
    }

    if (Array.isArray(res.data?.teams)) {
        return res.data;
    }

    return {
        teams: [],
        total: 0,
        pageNumber: query.pageNumber ?? 1,
        pageSize: query.pageSize ?? 10,
        hasNextPage: false,
        filters: {
            colors: [],
            icons: [],
        },
    };
};

export const getTeamUsers = async (teamId: number) => {
    const res = await api.get(`/teams/${teamId}/users`, {
        withCredentials: true,
    });

    const payload = res.data as
        | TeamUser[]
        | {
              users?: TeamUser[];
          };

    if (Array.isArray(payload)) return payload;
    return Array.isArray(payload?.users) ? payload.users : [];
};
