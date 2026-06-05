import { NotificationPayload } from './NotificationType';
import { NotificationItem } from './NotificationItemType';

export type NotificationContextType = {
    notifications: NotificationItem[];
    unreadCount: number;
    addNotification: (payload: NotificationPayload) => void;
    markAllAsRead: () => void;
    refreshNotifications: () => Promise<void>;
};
