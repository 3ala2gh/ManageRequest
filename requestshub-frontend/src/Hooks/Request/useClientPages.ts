import { useQuery } from '@tanstack/react-query';
import { getClientPages } from '../../api/pages/pages.api';

export const useClientPages = () => {
    return useQuery({
        queryKey: ['client-pages'],
        queryFn: getClientPages,
        staleTime: 90_000,
    });
};
