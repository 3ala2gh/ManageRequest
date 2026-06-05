import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateRole, UpdateRolePayload } from '../api/roles/roles';
import toast from 'react-hot-toast';

export function useUpdateRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: UpdateRolePayload) => updateRole(payload),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            toast.error(error?.message || 'Failed to update role');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['roles-management'] });
            queryClient.invalidateQueries({ queryKey: ['user-roles'] });
            toast.success('Role updated successfully');
        },
    });
}
