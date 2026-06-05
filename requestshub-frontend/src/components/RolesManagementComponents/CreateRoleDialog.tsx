import { useEffect, useMemo } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import Modal from '../ui/Modal';
import { Icons } from '../../Svg/Icons';
import Loader from '../SharedComponents/Loader';
import ErrorMessage from '../SharedComponents/ErrorMessage';
import { useAllPermissions } from '../../Hooks/useAllPermissions';
import { useCreateRole } from '../../Hooks/useCreateRole';
import { useUpdateRole } from '../../Hooks/useUpdateRole';
import { PermissionItem } from '../../Types/PermissionType';
import { RoleManagementItem } from '../../Types/RolesManagementType';
import { useRoleDialogForm, type GroupKey } from '../../Hooks/RoleHook/useRoleDialogForm';

const GROUP_ORDER: GroupKey[] = [
    'VIEW',
    'CHANGE STATUS',
    'CREATE AND MANAGEMENT',
];

const getPermissionGroup = (permissionName: string): GroupKey => {
    const upper = permissionName.toUpperCase();

    if (upper.startsWith('VIEW_')) return 'VIEW';

    if (
        upper.startsWith('MOVE_') ||
        upper.includes('STATE') ||
        upper.includes('STATUS')
    ) {
        return 'CHANGE STATUS';
    }

    return 'CREATE AND MANAGEMENT';
};

const formatPermissionLabel = (permissionName: string) =>
    permissionName
        .toLowerCase()
        .split('_')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');

export default function CreateRoleDialog({
    isOpen,
    onClose,
    mode = 'create',
    roleToEdit,
}: {
    isOpen: boolean;
    onClose: () => void;
    mode?: 'create' | 'edit';
    roleToEdit?: RoleManagementItem | null;
}) {
    const isEditMode = mode === 'edit' && !!roleToEdit;
    const { data: permissions = [], isLoading, isError } = useAllPermissions();
    const createRoleMutation = useCreateRole();
    const updateRoleMutation = useUpdateRole();

    const isSubmitting =
        createRoleMutation.isPending || updateRoleMutation.isPending;

    const mutationError = isEditMode
        ? updateRoleMutation.error
        : createRoleMutation.error;

    const {
        roleName,
        selectedPermissionIds,
        expandedGroups,
        formError,
        selectedSet,
        setRoleName,
        setFormError,
        togglePermission,
        toggleGroup,
        resetForm,
        initializeFromRole,
        validateForm,
    } = useRoleDialogForm();

    useEffect(() => {
        if (!isOpen) return;

        if (isEditMode && roleToEdit) {
            initializeFromRole(roleToEdit);
            return;
        }

        resetForm();
    }, [isOpen, isEditMode, roleToEdit, initializeFromRole, resetForm]);

    const groupedPermissions = useMemo(() => {
        const grouped: Record<GroupKey, PermissionItem[]> = {
            VIEW: [],
            'CHANGE STATUS': [],
            'CREATE AND MANAGEMENT': [],
        };

        permissions.forEach((permission) => {
            grouped[getPermissionGroup(permission.name)].push(permission);
        });

        return grouped;
    }, [permissions]);

    const handleSubmit = () => {
        if (!validateForm()) return;

        const normalizedRoleName = roleName.trim();

        if (isEditMode && roleToEdit) {
            updateRoleMutation.mutate(
                {
                    id: roleToEdit.id,
                    roleName: normalizedRoleName,
                    permissionIds: selectedPermissionIds,
                },
                { onSuccess: onClose },
            );
            return;
        }

        createRoleMutation.mutate(
            {
                roleName: normalizedRoleName,
                permissionIds: selectedPermissionIds,
            },
            { onSuccess: onClose },
        );
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={() => {
                if (!isSubmitting) onClose();
            }}
            size="xl"
            showClose={false}
        >
            <div className="space-y-6 text-left">
                <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-bold text-gray-900">
                        Role Information
                    </h2>
                    <button
                        type="button"
                        onClick={() => {
                            if (!isSubmitting) onClose();
                        }}
                        disabled={isSubmitting}
                        className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Icons.X />
                    </button>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-800">
                        Role Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        value={roleName}
                        onChange={(event) => {
                            setRoleName(event.target.value);
                            if (formError) setFormError('');
                        }}
                        maxLength={100}
                        placeholder="Enter role name"
                        className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-700 shadow-sm transition-all placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-4">
                    <h3 className="text-xl font-semibold text-gray-900">
                        Permissions
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Permissions assigned to this role
                    </p>
                    <div className="my-4 h-px w-full bg-gray-200" />

                    {isLoading ? (
                        <Loader />
                    ) : isError ? (
                        <ErrorMessage
                            error="Failed to load permissions"
                            Textcolor="text-red-500"
                            borderColor="text-red-300"
                        />
                    ) : (
                        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-2">
                            {GROUP_ORDER.map((groupKey) => {
                                const groupItems = groupedPermissions[groupKey];
                                const selectedCount = groupItems.filter((item) =>
                                    selectedSet.has(item.id),
                                ).length;

                                return (
                                    <div
                                        key={groupKey}
                                        className="overflow-hidden rounded-lg border border-gray-200"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleGroup(groupKey)}
                                            className="flex w-full items-center justify-between bg-gray-50 px-4 py-3 text-left"
                                        >
                                            <h4 className="text-base font-semibold text-gray-800">
                                                {groupKey}
                                            </h4>
                                            <div className="flex items-center gap-3">
                                                <span className="text-sm font-medium text-gray-500">
                                                    {selectedCount} of {groupItems.length}
                                                </span>
                                                <FiChevronDown
                                                    className={`text-gray-500 transition-transform ${
                                                        expandedGroups[groupKey]
                                                            ? 'rotate-180'
                                                            : 'rotate-0'
                                                    }`}
                                                />
                                            </div>
                                        </button>

                                        {expandedGroups[groupKey] &&
                                            (groupItems.length === 0 ? (
                                                <div className="px-4 py-3 text-xs text-gray-400">
                                                    No permissions in this section
                                                </div>
                                            ) : (
                                                <div className="divide-y divide-gray-100 bg-white">
                                                    {groupItems.map((permission) => {
                                                        const isEnabled = selectedSet.has(
                                                            permission.id,
                                                        );

                                                        return (
                                                            <div
                                                                key={permission.id}
                                                                className="flex items-center justify-between px-4 py-2.5"
                                                            >
                                                                <span className="text-sm font-medium text-gray-800">
                                                                    {formatPermissionLabel(
                                                                        permission.name,
                                                                    )}
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        togglePermission(
                                                                            permission.id,
                                                                        )
                                                                    }
                                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                                                        isEnabled
                                                                            ? 'bg-blue-600'
                                                                            : 'bg-gray-300'
                                                                    }`}
                                                                >
                                                                    <span
                                                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                                            isEnabled
                                                                                ? 'translate-x-6'
                                                                                : 'translate-x-1'
                                                                        }`}
                                                                    />
                                                                </button>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ))}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {formError && (
                    <p className="text-sm font-medium text-red-500">{formError}</p>
                )}
                {mutationError && (
                    <p className="text-sm font-medium text-red-500">
                        {(mutationError as Error).message}
                    </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() => {
                            if (!isSubmitting) onClose();
                        }}
                        disabled={isSubmitting}
                        className="cursor-pointer rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isLoading || isSubmitting}
                        className="cursor-pointer rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-500"
                    >
                        {isSubmitting
                            ? isEditMode
                                ? 'Updating...'
                                : 'Creating...'
                            : isEditMode
                              ? 'Update Role'
                              : 'Create Role'}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
