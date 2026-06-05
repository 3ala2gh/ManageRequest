import { useQuery } from '@tanstack/react-query';
import { getRequestID } from '../../api/request/requests';

export const useRequestID = (requestId: number) => {
    return useQuery({
        queryKey: ['request-id', requestId],
        queryFn: () => getRequestID(requestId),
        enabled: requestId !== null,
        staleTime: 90_000,
    });
};
