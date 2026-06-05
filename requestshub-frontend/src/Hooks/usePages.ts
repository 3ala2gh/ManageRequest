import { useQuery } from '@tanstack/react-query';
import { getPages } from '../api/pages/pages.api';

export const usePages = () => {
    return useQuery({
        queryKey: ['pages'],
        queryFn: getPages,
        staleTime: 90_000,
    });
};
