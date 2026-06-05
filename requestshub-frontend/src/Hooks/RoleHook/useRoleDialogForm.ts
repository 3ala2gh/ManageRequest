import { useCallback, useMemo, useState } from 'react';
import { RoleManagementItem } from '../../Types/RolesManagementType';

export type GroupKey = 'VIEW' | 'CHANGE STATUS' | 'CREATE AND MANAGEMENT';
export const DEFAULT_EXPANDED_GROUPS: Record<GroupKey, boolean> = {
    VIEW: false,
    'CHANGE STATUS': false,
    'CREATE AND MANAGEMENT': false,
};
type UseRoleDialogFormReturn = {
    roleName: string;
    selectedPermissionIds: number[];
    expandedGroups: Record<GroupKey, boolean>;
    formError: string;
    selectedSet: Set<number>;
    setRoleName: (value: string) => void;
    setFormError: (value: string) => void;
    togglePermission: (permissionId: number) => void;
    toggleGroup: (groupKey: GroupKey) => void;
    resetForm: () => void;
    initializeFromRole: (roleToEdit?: RoleManagementItem | null) => void;
    validateForm: () => boolean;
};
export function useRoleDialogForm(): UseRoleDialogFormReturn {
    const [roleName, setRoleName] = useState('');
    const [selectedPermissionIds, setSelectedPermissionIds] = useState<
        number[]
    >([]);
    const [expandedGroups, setExpandedGroups] = useState<
        Record<GroupKey, boolean>
    >(DEFAULT_EXPANDED_GROUPS);
    const [formError, setFormError] = useState('');

    const selectedSet = useMemo(
        () => new Set(selectedPermissionIds),
        [selectedPermissionIds],
    );

    const togglePermission = useCallback((permissionId: number) => {
        setSelectedPermissionIds((prev) => {
            if (prev.includes(permissionId)) {
                return prev.filter((id) => id !== permissionId);
            }
            return [...prev, permissionId];
        });
    }, []);

    const toggleGroup = useCallback((groupKey: GroupKey) => {
        setExpandedGroups((prev) => ({
            ...prev,
            [groupKey]: !prev[groupKey],
        }));
    }, []);

    const resetForm = useCallback(() => {
        setRoleName('');
        setSelectedPermissionIds([]);
        setExpandedGroups({ ...DEFAULT_EXPANDED_GROUPS });
        setFormError('');
    }, []);

    const initializeFromRole = useCallback(
        (roleToEdit?: RoleManagementItem | null) => {
            setRoleName(roleToEdit?.roleName ?? '');
            setSelectedPermissionIds(
                (roleToEdit?.permissions ?? []).map(
                    (permission) => permission.id,
                ),
            );
            setExpandedGroups({ ...DEFAULT_EXPANDED_GROUPS });
            setFormError('');
        },
        [],
    );

    const validateForm = useCallback(() => {
        const normalizedRoleName = roleName.trim();

        if (!normalizedRoleName) {
            setFormError('Role name is required');
            return false;
        }

        if (selectedPermissionIds.length === 0) {
            setFormError('Choose at least one permission');
            return false;
        }

        setFormError('');
        return true;
    }, [roleName, selectedPermissionIds.length]);

    return {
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
    };
}
