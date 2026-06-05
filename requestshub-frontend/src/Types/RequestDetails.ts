export type RequestDetails = {
    id: number;
    requestTitle: string;
    requestType: string;
    priority: string;
    moreInformation: string | null;
    attachment: string | null;
    attachmentOriginalName: string | null;
    createdAt: string;
    updatedAt: string;
    statusId: number;
    status: { id: number; name: string } | null;
    history?: {
        id: number;
        createdAt: string;
        fromStatus: { id: number; name: string } | null;
        toStatus: { id: number; name: string };
        changedByUser: {
            id: number;
            name: string;
            role: { roleName: string };
        };
    }[];
    notes?: {
        id: number;
        note: string;
        createdAt: string;
        author: {
            id: number;
            name: string;
            role: { roleName: string };
        };
        mentions?: {
            id: number;
            mentionedUserId: number;
            mentionedUser: {
                id: number;
                name: string;
                email: string;
            };
        }[];
    }[];
    pages: { id: number; pageName: string }[];

    client: {
        id: number;
        projectName: string;
        teamId: number | null;
        user: { id: number; name: string; email: string };
        team: {
            id: number;
            name: string;
            users: { id: number; name: string }[];
        } | null;
    };
};
