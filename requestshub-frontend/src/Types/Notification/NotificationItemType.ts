import { NotificationPayload } from './NotificationType';

export type NotificationItem = NotificationPayload & {
    id: number;
    isRead: boolean;
    createdAt: string;
};
