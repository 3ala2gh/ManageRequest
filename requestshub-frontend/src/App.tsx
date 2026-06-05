import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import DashboardLayout from './Pages/DashboardLayout';
import AccessDenied from './Pages/AccessDenied';
import Login from './Pages/Login';
import ClientManagementPage from './Pages/ClientManagementPage';
import { ClientRegistrationPage } from './Pages/ClientRegistrationForm';
import { useAuth } from './Hooks/useAuth';
import EmailResetPasswordRequest from './Pages/ResetPasswordRequest';
import ChangePassword from './Pages/ChangePassword';
import ResetPassword from './Pages/ResetPassword';
import ResetPasswordRequestResult from './Pages/ResetPasswordRequestResult';

import Settings from './Pages/Settings';
import ClientDashboard from './Pages/ClientDashboard';
import UsersPage from './Pages/UsersPage';
import { UserRegistrationPage } from './Pages/CreateUser';
import { PERMISSIONS } from './constants/permissions';
import RequestsDashboard from './Pages/RequestsDashboard';
import TeamsManagement from './Pages/TeamsManagement';
import RolesManagement from './Pages/RolesManagement';
import LoggerDashboard from './Pages/LoggerDashboard';

function App() {
    const { permissions, isFirstLogin, accessToken } = useAuth();
    const permissionSet = new Set(permissions ?? []);

    const getIndexElement = () => {
        if (!accessToken) return <Navigate to="/login" replace />;
        if (isFirstLogin) {
            return <Navigate to="/change-password" replace />;
        }

        if (permissionSet.has(PERMISSIONS.VIEW_CLIENT_MANAGEMENT)) {
            return <Navigate to="/client-management" replace />;
        }
        if (permissionSet.has(PERMISSIONS.VIEW_USER_MANAGEMENT)) {
            return <Navigate to="/users-management" replace />;
        }
        if (permissionSet.has(PERMISSIONS.VIEW_TEAMS_MANAGEMENT)) {
            return <Navigate to="/teams-management" replace />;
        }

        if (permissionSet.has(PERMISSIONS.VIEW_REQUEST_DASHBOARD)) {
            return <Navigate to="/requirements-dashboard" replace />;
        }
        if (permissionSet.has(PERMISSIONS.VIEW_ROLES_MANAGEMENT)) {
            return <Navigate to="/role-management" replace />;
        }
        if (permissionSet.has(PERMISSIONS.VIEW_LOG_AUDIT_PAGE)) {
            return <Navigate to="/logger-dashboard" replace />;
        }

        if (permissionSet.has(PERMISSIONS.VIEW_CLIENT_DASHBOARD)) {
            return <Navigate to="/Client-Dashboard" replace />;
        }

        return <Navigate to="/setting" replace />;
    };
    return (
        <>
            <Routes>
                <Route path="/" element={<DashboardLayout />}>
                    <Route index element={getIndexElement()} />
                    <Route
                        path="client-management"
                        element={
                            <ProtectedRoute
                                requiredPermissions={[
                                    PERMISSIONS.VIEW_CLIENT_MANAGEMENT,
                                ]}
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                <ClientManagementPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="users-management"
                        element={
                            <ProtectedRoute
                                requiredPermissions={[]}
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                <UsersPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="users-management/create-user"
                        element={
                            <ProtectedRoute
                                requiredPermissions={[PERMISSIONS.CREATE_USER]}
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                <UserRegistrationPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="client-management/create-new-client"
                        element={
                            <ProtectedRoute
                                requiredPermissions={[
                                    PERMISSIONS.CREATE_CLIENT,
                                ]}
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                <ClientRegistrationPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="teams-management"
                        element={
                            <ProtectedRoute
                                requiredPermissions={[
                                    PERMISSIONS.VIEW_TEAMS_MANAGEMENT,
                                ]}
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                <TeamsManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="requirements-dashboard"
                        element={
                            <ProtectedRoute
                                requiredPermissions={[
                                    PERMISSIONS.VIEW_REQUEST_DASHBOARD,
                                ]}
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                <RequestsDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="Client-Dashboard"
                        element={
                            <ProtectedRoute
                                requiredPermissions={[
                                    PERMISSIONS.VIEW_CLIENT_DASHBOARD,
                                ]}
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                {isFirstLogin ? (
                                    <Navigate to="/change-password" replace />
                                ) : (
                                    <ClientDashboard />
                                )}
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="role-management"
                        element={
                            <ProtectedRoute
                                requiredPermissions={[
                                    PERMISSIONS.VIEW_ROLES_MANAGEMENT,
                                ]}
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                <RolesManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
  path="logger-dashboard"
  element={
    <ProtectedRoute
      requiredPermissions={[PERMISSIONS.VIEW_LOG_AUDIT_PAGE]}
      currentPermissions={permissions}
      accessToken={accessToken}
    >
      <LoggerDashboard />
    </ProtectedRoute>
  }
/>


                    <Route
                        path="setting"
                        element={
                            <ProtectedRoute
                                currentPermissions={permissions}
                                accessToken={accessToken}
                            >
                                <Settings />
                            </ProtectedRoute>
                        }
                    />
                </Route>
                <Route path="login" element={<Login />} />

                <Route
                    path="change-password"
                    element={
                        <ProtectedRoute
                            currentPermissions={permissions}
                            accessToken={accessToken}
                        >
                            {!isFirstLogin ? (
                                <Navigate to="/" replace />
                            ) : (
                                <ChangePassword />
                            )}
                        </ProtectedRoute>
                    }
                />

                <Route path="AccessDenied" element={<AccessDenied />} />
                <Route
                    path="forgot-password"
                    element={<EmailResetPasswordRequest />}
                />
                <Route path="reset-password" element={<ResetPassword />} />
                <Route
                    path="reset-password-response"
                    element={<ResetPasswordRequestResult />}
                />
                <Route path="*" element={<AccessDenied />} />
            </Routes>
        </>
    );
}

function ProtectedRoute({
    requiredPermissions,
    currentPermissions,
    accessToken,
    children,
}: {
    requiredPermissions?: string[];
    currentPermissions: string[] | undefined;
    accessToken: string | undefined;
    children: React.ReactNode;
}) {
    if (!accessToken) {
        return <Navigate to="/login" replace />;
    }

    if (!requiredPermissions || requiredPermissions.length === 0) {
        return <>{children}</>;
    }

    const permissionSet = new Set(currentPermissions ?? []);
    const hasRequiredPermission = requiredPermissions.some((permission) =>
        permissionSet.has(permission),
    );

    if (hasRequiredPermission) {
        return <>{children}</>;
    }

    return <Navigate to="/AccessDenied" replace />;
}

export default App;
