export type TeamsManagementResponse = {
    teams: {
        id: number;
        name: string;
        color: string;
        icon: string;
        users: {
            id: number;
            name: string;
            email: string;
            phoneNumber?: string;
        }[];
    }[];
    total: number;
    pageNumber: number;
    pageSize: number;
    hasNextPage: boolean;
    filters: {
        colors: string[];
        icons: string[];
    };
};

export type TeamsManagementQuery = {
    search?: string;
    color?: string;
    icon?: string;
    pageNumber?: number;
    pageSize?: number;
    sortDirection?: 'asc' | 'desc';
};

export type TeamUser = {
    id: number;
    name: string;
    email?: string;
    phoneNumber?: string | null;
    role?: {
        id: number;
        roleName: string;
    };
    completedCount?: number;
    toDoCount?: number;
    inProgressCount?: number;
    doneCount?: number;
    statusCounts?: Array<{
        statusName?: string;
        name?: string;
        count?: number;
    }>;
};
