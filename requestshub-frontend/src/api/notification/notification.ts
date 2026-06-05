/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "../../config/axios.config";
import { NotificationRecord } from "../../Types/Notification/NotificationType";

export async function getMyNotifications() {
    try {
        const response = await api.get('/notifications/me');
        return response.data as NotificationRecord[];
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message || 'Failed to get notifications',
        );
    }
}

export async function markMyNotificationsAsRead(notificationIds?: number[]) {
    try {
        const response = await api.patch('/notifications/read', {
            notificationIds,
        });
        return response.data as { updatedCount: number };
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message ||
                'Failed to mark notifications as read',
        );
    }
}