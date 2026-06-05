import { api } from '../../config/axios.config';
import {
    ClientRequestsPage,
    ClientRequestsQuery,
} from '../../Types/ClientRequestsDtoType';

export type ReqDashSortDirection = 'asc' | 'desc';

export const getClientRequests = async ({
    pageNumber,
    pageSize = 30,
    priority,
    search,
    sortDirection = 'desc',
    type,
}: ClientRequestsQuery) => {
    const res = await api.get('/requests/dash', {
        params: {
            pageNumber,
            pageSize,
            ...(search ? { search } : {}),
            ...(type ? { type } : {}),
            ...(priority ? { priority } : {}),
            sortDirection,
        },
    });

    return res.data as ClientRequestsPage;
};
