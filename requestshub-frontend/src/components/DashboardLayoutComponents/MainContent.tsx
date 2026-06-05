import { Outlet, useLocation } from 'react-router-dom';
import { Icons } from '../../Svg/Icons';
import { getInitialsName } from '../../Hooks/common/GetInitialName';
import NotificationBell from './NotificationBell';
import { MainContentProps } from '../../Types/Dashboard/MainContentPropsType';
import { PERMISSIONS } from '../../constants/permissions';
import { useAuth } from '../../Hooks/useAuth';
export default function MainContent({
    setIsSidebarOpen,
    name,
    role,
}: MainContentProps) {
    const routeTitles: Record<string, string> = {
        '/client-management': 'Client Management',
        '/client-management/create-new-client': 'Create New Client',

        '/Client-Dashboard': 'Client Dashboard',

        '/users-management': 'Users Management',
        '/users-management/create-user': 'Create User',

        '/teams-management': 'Teams Management',

        '/role-management': 'Roles Management',

        '/requirements-dashboard': 'Requirements Dashboard',
        '/logger-dashboard': 'Logger Dashboard',
        '/setting': 'Account Settings',
    };
    const location = useLocation();
    const currentTitle = routeTitles[location.pathname] || '/';
    const isRequirementsDashboard =
        location.pathname === '/requirements-dashboard';
    const { permissions } = useAuth();
    const permissionSet = new Set(permissions ?? []);
    const canViewNotification = permissionSet.has(
        PERMISSIONS.VIEW_NOTIFICATION,
    );

    return (
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Header */}
            <header className="h-18 bg-white  flex items-center justify-between p-6 lg:p-11  shrink-0">
                <div className="flex items-center gap-4">
                    <span className="hidden lg:block text-2xl font-medium">
                        {currentTitle}
                    </span>
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="p-2 lg:hidden text-gray-600 hover:bg-gray-100 rounded-md cursor-pointer"
                    >
                        <Icons.Menu />
                    </button>
                </div>

                <div className="flex items-center gap-3 p-2.5 rounded-2xl transition-all duration-300 border-white justify-center">
                    {canViewNotification && <NotificationBell />}

                    <div className="flex items-center justify-center w-11 h-11 bg-primaryBlue text-white rounded-full font-bold text-sm shrink-0 shadow-sm ring-2 ring-white">
                        {getInitialsName(name)}
                    </div>

                    <div className="flex flex-col min-w-0 animate-in fade-in slide-in-from-left-2 duration-500 items-start mr-5">
                        <div className="flex gap-0.5 justify-center flex-col items-center">
                            <span className="text-slate-900 font-bold text-sm leading-tight truncate w-full text-left">
                                {name}
                            </span>
                            <span className="text-[8px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider mt-1">
                                {role}
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/*  Content Area */}
            <main
                className={`flex-1 min-h-0 p-4 lg:p-8 ${isRequirementsDashboard ? 'overflow-hidden' : 'overflow-auto'}`}
            >
                <div
                    className={`rounded-2xl bg-white p-3 shadow-sm lg:p-5 ${isRequirementsDashboard ? 'h-full min-h-0' : 'min-h-150'}`}
                >
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
