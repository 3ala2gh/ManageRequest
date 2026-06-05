import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import BaseRequestsTable from '../components/SharedComponents/BaseRequestsTable';
import ErrorMessage from '../components/SharedComponents/ErrorMessage';
import Loader from '../components/SharedComponents/Loader';
import RolesManagementFilter from '../components/RolesManagementComponents/RolesManagementFilter';
import CreateRoleDialog from '../components/RolesManagementComponents/CreateRoleDialog';
import { useRolesManagement } from '../Hooks/useRolesManagement';
import { UseGetRole } from '../Hooks/Users/UseGetRole';
import { roleHeaders } from '../constants/RolesManagement/RoleHeaders';
import { pageSizeOptions } from '../constants/TeamsManagement/PageSizeOptions';
import { Icons } from '../Svg/Icons';
import { RoleManagementItem } from '../Types/RolesManagementType';
import { useAuth } from '../Hooks/useAuth';
import { PERMISSIONS } from '../constants/permissions';

export default function RolesManagement() {
    const [search, setSearch] = useState('');
    const [roleName, setRoleName] = useState('');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(1);
    const [isCreateRoleModalOpen, setIsCreateRoleModalOpen] = useState(false);
    const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
    const [selectedRole, setSelectedRole] = useState<RoleManagementItem | null>(
        null,
    );
    const [debouncedSearch] = useDebounce(search, 600);
    const { roleOptions } = UseGetRole({ excludeClient: false });

    const { data, isLoading, isError } = useRolesManagement({
        search: debouncedSearch.trim() || undefined,
        roleName: roleName || undefined,
        sortDirection,
        pageNumber: page,
        pageSize,
    });

    const roles = data?.roles ?? [];
    const total = data?.total ?? roles.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const { permissions } = useAuth();
    const permissionSet = new Set(permissions ?? []);
    const canUpdateRole = permissionSet.has(PERMISSIONS.UPDATE_ROLE);

    if (isError) {
        return (
            <div className="absolute left-2/4 top-2/4">
                <ErrorMessage
                    error="Failed to load roles"
                    Textcolor="text-red-500"
                    borderColor="text-red-300"
                />
            </div>
        );
    }

    return (
        <>
            <div className="mb-8 flex items-start justify-between">
                <div className="flex flex-col items-start text-left">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                        Roles Management
                    </h1>
                    <p className="mt-1 max-w-xl text-base text-gray-500">
                        View and search system roles.
                    </p>
                </div>
                {canUpdateRole && (
                    <button
                        type="button"
                        onClick={() => {
                            setDialogMode('create');
                            setSelectedRole(null);
                            setIsCreateRoleModalOpen(true);
                        }}
                        className="bg-gray-900 w-fit px-4 py-3 text-white rounded-2xl cursor-pointer capitalize font-bold"
                    >
                        + Create role
                    </button>
                )}
            </div>

            <RolesManagementFilter
                search={search}
                roleName={roleName}
                sortDirection={sortDirection}
                roleOptions={roleOptions}
                onSearchChange={(value) => {
                    setSearch(value);
                    setPage(1);
                }}
                onRoleNameChange={(value) => {
                    setRoleName(value);
                    setPage(1);
                }}
                onSortDirectionChange={(value) => {
                    setSortDirection(value);
                    setPage(1);
                }}
                onClear={() => {
                    setSearch('');
                    setRoleName('');
                    setSortDirection('asc');
                    setPage(1);
                }}
            />

            {isLoading ? (
                <div className="mb-4">
                    <Loader />
                </div>
            ) : (
                <BaseRequestsTable
                    headers={roleHeaders}
                    hasRows={roles.length > 0}
                    showPageSize
                    pageSize={pageSize}
                    pageSizeOptions={pageSizeOptions}
                    onPageSizeChange={(value) => {
                        setPageSize(value);
                        setPage(1);
                    }}
                    emptyText="No roles found yet"
                >
                    {roles.map((role) => (
                        <tr key={role.id} className="text-sm text-gray-700">
                            <td className="px-6 py-4 font-semibold text-blue-600">
                                {role.id}
                            </td>
                            <td className="px-6 py-4 font-semibold text-gray-900">
                                {role.roleName}
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-700">
                                {role.permissions?.length ?? 0}
                            </td>
                            <td className="px-6 py-4">
                                {canUpdateRole && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDialogMode('edit');
                                            setSelectedRole(role);
                                            setIsCreateRoleModalOpen(true);
                                        }}
                                        className="text-blue-600 flex items-center justify-center gap-1.5 hover:text-blue-800 transition-colors text-sm font-bold cursor-pointer mx-auto"
                                    >
                                        <Icons.Edit />
                                        Edit
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </BaseRequestsTable>
            )}

            <div className="mt-4 flex w-full items-center justify-between">
                <p className="text-sm text-gray-500">
                    Showing {roles.length} of {total} roles
                </p>
                <div className="flex flex-1 items-center justify-center gap-2">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="cursor-pointer p-2 rounded-lg border border-gray-300 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                    >
                        <Icons.ArrowLeft />
                    </button>
                    <div className="flex items-center gap-1">
                        {Array.from(
                            { length: totalPages },
                            (_, i) => i + 1,
                        ).map((num) => (
                            <button
                                key={num}
                                onClick={() => setPage(num)}
                                className={`cursor-pointer h-9 rounded-lg text-sm font-medium transition-all p-2 ${
                                    page === num
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                                        : 'bg-white border border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600'
                                }`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        disabled={!data?.hasNextPage && page >= totalPages}
                        onClick={() =>
                            setPage((p) => Math.min(totalPages, p + 1))
                        }
                        className="cursor-pointer p-2 rounded-lg border border-gray-300 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                    >
                        <Icons.ArrowRight />
                    </button>
                </div>
                <div className="w-37.5" />
            </div>

            <CreateRoleDialog
                isOpen={isCreateRoleModalOpen}
                mode={dialogMode}
                roleToEdit={selectedRole}
                onClose={() => {
                    setIsCreateRoleModalOpen(false);
                    setSelectedRole(null);
                    setDialogMode('create');
                }}
            />
        </>
    );
}
