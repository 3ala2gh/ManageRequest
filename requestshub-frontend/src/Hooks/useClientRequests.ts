import { useInfiniteQuery } from '@tanstack/react-query';
import {
    getClientRequests,
    ReqDashSortDirection,
} from '../api/users/usersRequests';
import { ClientRequestsQuery } from '../Types/ClientRequestsDtoType';

type Props = {
    priority: string;
    search: string;
    sortDirection: ReqDashSortDirection;
    type: string;
};

export const useClientRequests = ({
    priority,
    search,
    sortDirection,
    type,
}: Props) => {
    return useInfiniteQuery({
        queryKey: [
            'client-req-dash',
            {
                priority,
                search,
                sortDirection,
                type,
            },
        ],
        queryFn: ({ pageParam }) =>
            getClientRequests({
                pageNumber: pageParam,
                pageSize: 20,
                priority,
                search,
                sortDirection,
                type,
            } satisfies ClientRequestsQuery),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) =>
            lastPage.hasNextPage ? allPages.length + 1 : undefined,
        placeholderData: (previousData) => previousData,
        retry: false,
    });
};
