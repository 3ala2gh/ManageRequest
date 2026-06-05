import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { socket } from '../lib/socket';
import { useUser } from '../context/GetMeContext';
import { NOTIFICATIONS_QUERY_KEY } from './useNotificationsQuery';

export const useRealtimeRequests = () => {
    const queryClient = useQueryClient();
    const { user } = useUser();

    useEffect(() => {
        if (!user?.id) {
            socket.disconnect();
            return;
        }

        const joinUserRoom = () => {
            if (!socket.connected) return;
            socket.emit('join-user', { userId: user.id });
        };

        const onRequestStatusChanged = () => {
            queryClient.invalidateQueries({ queryKey: ['client-req-dash'] });
            queryClient.invalidateQueries({ queryKey: ['request-id'] });
            queryClient.invalidateQueries({ queryKey: ['client-requests'] });
        };

        const onNotificationCreated = () => {
            void queryClient.invalidateQueries({
                queryKey: [...NOTIFICATIONS_QUERY_KEY, user.id],
            });
        };

        socket.on('connect', joinUserRoom);
        socket.on('request-status-changed', onRequestStatusChanged);
        socket.on('notification-created', onNotificationCreated);

        // Prevent connect() races when a connection attempt is already in-flight.
        if (!socket.connected && !socket.active) {
            socket.connect();
        }

        if (socket.connected) {
            joinUserRoom();
        }

        return () => {
            socket.off('connect', joinUserRoom);
            socket.off('request-status-changed', onRequestStatusChanged);
            socket.off('notification-created', onNotificationCreated);
        };
    }, [queryClient, user?.id]);
};
