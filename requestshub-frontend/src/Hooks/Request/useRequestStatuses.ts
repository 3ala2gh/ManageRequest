import { useQuery } from '@tanstack/react-query';
import { getRequestStatuses } from '../../api/request/requests';

export const useRequestStatuses = () => {
    return useQuery({
        queryKey: ['request-statuses'],
        queryFn: getRequestStatuses,
        staleTime: 90_000,
    });
};
