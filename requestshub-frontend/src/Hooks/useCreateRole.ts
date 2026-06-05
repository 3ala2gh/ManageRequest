import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createRole, CreateRolePayload } from '../api/roles/roles';
import toast from 'react-hot-toast';

export function useCreateRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateRolePayload) => createRole(payload),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            toast.error(error?.message || 'Failed to create role');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['roles-management'] });
            queryClient.invalidateQueries({ queryKey: ['user-roles'] });
            toast.success('Role created successfully');
        },
    });
}
