import { useEffect, useRef, useState } from 'react';
import { FiBell } from 'react-icons/fi';
import { useNotifications } from '../../context/NotificationContext';

export default function NotificationBell() {
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const notificationsPanelRef = useRef<HTMLDivElement | null>(null);
    const { notifications, unreadCount, markAllAsRead } = useNotifications();

    const closeNotifications = () => {
        if (isNotificationsOpen) {
            markAllAsRead();
        }
        setIsNotificationsOpen(false);
    };

    useEffect(() => {
        if (!isNotificationsOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (!notificationsPanelRef.current?.contains(target)) {
                closeNotifications();
            }
        };

        document.addEventListener('mousedown', handleClickOutside, true);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside, true);
        };
    }, [isNotificationsOpen]);

    return (
        <div className="relative" ref={notificationsPanelRef}>
            <button
                type="button"
                onClick={() => {
                    if (isNotificationsOpen) {
                        closeNotifications();
                        return;
                    }
                    setIsNotificationsOpen(true);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
            >
                <FiBell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isNotificationsOpen && (
                <div className="absolute left-1/2 top-12 z-40 w-80 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                    <div className="border-b border-slate-100 px-2 py-2 text-sm font-semibold text-slate-800">
                        Notifications
                    </div>
                    <div className="max-h-80 overflow-auto">
                        {notifications.length === 0 ? (
                            <div className="px-2 py-4 text-sm text-slate-500">
                                No notifications yet
                            </div>
                        ) : (
                            notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`border-b border-slate-100 px-2 py-2 text-left last:border-b-0 ${
                                        !notification.isRead
                                            ? 'bg-red-50'
                                            : 'bg-white'
                                    }`}
                                >
                                    <div className="text-sm font-semibold text-slate-800">
                                        {notification.title}
                                    </div>
                                    <div className="text-xs text-slate-600">
                                        {notification.message}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
