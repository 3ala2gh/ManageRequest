/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/exhaustive-deps */
import {
    createContext,
    ReactNode,
    useContext,
    useMemo,
} from 'react';
import { NotificationContextType } from '../Types/Notification/NotificationContextType';

import { useAuth } from '../Hooks/useAuth';
import { useUser } from './GetMeContext';
import { PERMISSIONS } from '../constants/permissions';
import { useNotificationsQuery } from '../Hooks/useNotificationsQuery';

const NotificationContext = createContext<NotificationContextType | null>(null);

export default function NotificationProvider({
    children,
}: {
    children: ReactNode;
}) {
    const { accessToken, permissions } = useAuth();
    const { user } = useUser();
    const canViewRequestDashboard = new Set(permissions ?? []).has(
        PERMISSIONS.VIEW_REQUEST_DASHBOARD,
    );
    const canFetchNotifications =
        Boolean(accessToken) && Boolean(user?.id) && canViewRequestDashboard;

    const {
        notifications,
        addNotification,
        refreshNotifications,
        markAllAsReadMutation,
    } = useNotificationsQuery(user?.id, canFetchNotifications);

    const markAllAsRead = () => {
        const unreadIds = notifications
            .filter((notification) => !notification.isRead)
            .map((notification) => notification.id);

        if (unreadIds.length === 0) return;
        markAllAsReadMutation.mutate(unreadIds);
    };

    const unreadCount = useMemo(
        () =>
            notifications.filter((notification) => !notification.isRead).length,
        [notifications],
    );

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                addNotification,
                markAllAsRead,
                refreshNotifications,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('Component not in NotificationProvider');
    }
    return context;
}
