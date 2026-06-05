import SidebarButton from './SideBarButton';
import { Icons } from '../../Svg/Icons';
import { NavigationSectionProps } from '../../Types/SideBar/NavigationSectionType';
import { useAuth } from '../../Hooks/useAuth';
import { LuUser } from 'react-icons/lu';
import { MdOutlineAdminPanelSettings } from 'react-icons/md';
import { PERMISSIONS } from '../../constants/permissions';

export default function NavigationSection({
    isSidebarOpen,
}: NavigationSectionProps) {
    const { permissions } = useAuth();
    const permissionSet = new Set(permissions ?? []);
    const canViewClientDashboard = permissionSet.has(
        PERMISSIONS.VIEW_CLIENT_DASHBOARD,
    );
    const canManageClients = permissionSet.has(
        PERMISSIONS.VIEW_CLIENT_MANAGEMENT,
    );
    const canManageUsers = permissionSet.has(PERMISSIONS.VIEW_USER_MANAGEMENT);

    const canViewRequestDashboard = permissionSet.has(
        PERMISSIONS.VIEW_REQUEST_DASHBOARD,
    );
    const canViewTeamsManagement = permissionSet.has(
        PERMISSIONS.VIEW_TEAMS_MANAGEMENT,
    );
    const canManageRoles = permissionSet.has(PERMISSIONS.VIEW_ROLES_MANAGEMENT);
    const canViewAuditLogs = permissionSet.has(PERMISSIONS.VIEW_LOG_AUDIT_PAGE);

    return (
        <nav className="flex-1 mt-6 px-4 space-y-2">
            {canViewClientDashboard && (
                <SidebarButton
                    nav={'/Client-Dashboard'}
                    icon={<Icons.Dashboard />}
                    label="Client Dashboard"
                    isOpen={isSidebarOpen}
                />
            )}

            {canManageClients && (
                <SidebarButton
                    nav={'/client-management'}
                    icon={<LuUser className="w-6 h-6" />}
                    label="Client Management"
                    isOpen={isSidebarOpen}
                />
            )}

            {canManageUsers && (
                <SidebarButton
                    nav={'/users-management'}
                    icon={<Icons.Users />}
                    label="Users Management"
                    isOpen={isSidebarOpen}
                />
            )}

            {canViewTeamsManagement && (
                <SidebarButton
                    nav={'/teams-management'}
                    icon={<Icons.TeamsIcon />}
                    label="Teams Management"
                    isOpen={isSidebarOpen}
                />
            )}

            {canViewRequestDashboard && (
                <SidebarButton
                    nav={'/requirements-dashboard'}
                    icon={<Icons.Chart />}
                    label="Requirements Dashboard"
                    isOpen={isSidebarOpen}
                />
            )}
            {canManageRoles && (
                <SidebarButton
                    nav={'/role-management'}
                    icon={<Icons.FileText />}
                    label="Role Management"
                    isOpen={isSidebarOpen}
                />
            )}
            {canViewAuditLogs && (
                <SidebarButton
                    nav={'/logger-dashboard'}
                    icon={<MdOutlineAdminPanelSettings className="w-6 h-6" />}
                    label="Logger Dashboard"
                    isOpen={isSidebarOpen}
                />
            )}
        </nav>
    );
}
