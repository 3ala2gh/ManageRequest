import { useState, useEffect } from 'react';
import SideBar from '../components/DashboardLayoutComponents/SideBar';
import MainContent from '../components/DashboardLayoutComponents/MainContent';
import { useUser } from '../context/GetMeContext';
import { UseGetMe } from '../Hooks/login/UseGetMe';
import { useAuth } from '../Hooks/useAuth';
import { useRealtimeRequests } from '../Hooks/useRealtimeRequests';

export default function DashboardLayout() {
    const { accessToken } = useAuth();
    const { user } = useUser();
    const { getMe } = UseGetMe();
    useRealtimeRequests();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const role = user?.role as any;
    const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
    useEffect(() => {
        if (accessToken) {
            getMe();
        }
    }, [accessToken, getMe]);

    return (
        <div
            className="flex h-screen bg-gray-50 overflow-hidden font-sans"
            dir="ltr"
        >
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/10 z-20 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <SideBar
                isSidebarOpen={isSidebarOpen}
                setIsSidebarOpen={setIsSidebarOpen}
            />
            <MainContent
                name={user?.name || 'N/A'}
                role={role || 'N/A'}
                setIsSidebarOpen={setIsSidebarOpen}
            />
        </div>
    );
}
