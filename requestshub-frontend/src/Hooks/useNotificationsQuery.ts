import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    getMyNotifications,
    markMyNotificationsAsRead,
} from '../api/notification/notification';
import { NotificationItem } from '../Types/Notification/NotificationItemType';
import { NotificationPayload, NotificationRecord } from '../Types/Notification/NotificationType';

export const NOTIFICATIONS_QUERY_KEY = ['notifications'] as const;

export function useNotificationsQuery(
    userId: number | null | undefined,
    enabled: boolean,
) {
    const queryClient = useQueryClient();
    const queryKey = [...NOTIFICATIONS_QUERY_KEY, userId ?? null];

    const notificationsQuery = useQuery({
        queryKey,
        queryFn: async () => {
            const result = await getMyNotifications();
            return result.map(mapRecordToItem);
        },
        enabled,
        staleTime: 30_000,
    });

    const markAllAsReadMutation = useMutation({
        mutationFn: async (notificationIds: number[]) =>
            markMyNotificationsAsRead(notificationIds),
        onMutate: async (notificationIds) => {
            await queryClient.cancelQueries({ queryKey });
            const previous =
                queryClient.getQueryData<NotificationItem[]>(queryKey) ?? [];

            queryClient.setQueryData<NotificationItem[]>(queryKey, (current) =>
                (current ?? []).map((notification) =>
                    notificationIds.includes(notification.id)
                        ? { ...notification, isRead: true }
                        : notification,
                ),
            );

            return { previous };
        },
        onError: (_error, _variables, context) => {
            if (!context) return;
            queryClient.setQueryData(queryKey, context.previous);
        },
        onSettled: () => {
            void queryClient.invalidateQueries({ queryKey });
        },
    });

    const addNotification = (payload: NotificationPayload) => {
        queryClient.setQueryData<NotificationItem[]>(queryKey, (prev = []) => [
            {
                ...payload,
                id: Date.now(),
                isRead: false,
                createdAt: new Date().toISOString(),
            },
            ...prev,
        ]);
    };

    const refreshNotifications = async () => {
        if (!enabled) {
            await queryClient.removeQueries({ queryKey });
            return;
        }

        await queryClient.invalidateQueries({ queryKey });
    };

    return {
        notifications: enabled && notificationsQuery.data ? notificationsQuery.data : [],
        addNotification,
        refreshNotifications,
        markAllAsReadMutation,
    };
}

function mapRecordToItem(record: NotificationRecord): NotificationItem {
    return {
        id: record.id,
        title: record.title,
        message: record.message,
        requestId: record.requestId ?? undefined,
        isRead: record.isRead,
        createdAt: record.createdAt,
    };
}
