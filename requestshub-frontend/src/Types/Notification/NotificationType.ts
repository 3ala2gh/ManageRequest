export type NotificationPayload = {
    title: string;
    message: string;
    requestId?: number;
};

export type NotificationRecord = {
    id: number;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
    requestId?: number | null;
    teamId?: number | null;
    changedByUserId?: number | null;
};
