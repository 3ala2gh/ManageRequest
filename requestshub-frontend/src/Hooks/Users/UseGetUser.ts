import { useQuery } from '@tanstack/react-query';
import { api } from '../../config/axios.config';

export function UseGetUser(
    debouncedSearch: string,
    roleName: string,
    teamId: string,
    sortDirection: 'asc' | 'desc',
) {
    const {
        data: user,
        isLoading,
        isError,
    } = useQuery({
        queryKey: [
            'users-manegment',
            { debouncedSearch, roleName, teamId, sortDirection },
        ],
        queryFn: async () => {
            const params: {
                search?: string;
                roleName?: string;
                teamId?: number;
                sortDirection?: 'asc' | 'desc';
            } = {};

            if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
            if (roleName.trim())
                params.roleName = roleName.trim().toUpperCase();
            if (teamId.trim()) params.teamId = Number(teamId);
            params.sortDirection = sortDirection;

            const res = await api.get('/user/getAllUsers', { params });
            return Array.isArray(res.data) ? res.data : [];
        },
        retry: false,
    });
    return { user, isLoading, isError };
}
