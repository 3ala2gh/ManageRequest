import { ReqDashSortDirection } from "../api/users/usersRequests";

export type RequestStatusCount = {
    statusId: number;
    count: number;
};

export type ClientRequestDto = {
    id: number;
    userId?: number | null;
    user?: {
        id: number;
        name: string;
    } | null;
    requestTitle: string;
    requestType: string;
    priority: string;
    status: {
        id: number;
        name: string;
    };
    attachment?: string | null;
    attachmentOriginalName?: string | null;
    pages: Array<{ id: number; pageName: string }>;
    client: {
        id: number;
        projectName: string;
        teamId: number | null;
    };
};

export type ClientRequestsQuery = {
    pageNumber: number;
    pageSize?: number;
    priority?: string;
    search?: string;
    sortDirection?: ReqDashSortDirection;
    type?: string;
};


export type ClientRequestsPage = {
    requests: ClientRequestDto[];
    statusCounts: RequestStatusCount[];
    hasNextPage: boolean;
};
