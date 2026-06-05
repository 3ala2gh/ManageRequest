import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateRequestStatus } from '../../api/request/requests';
import toast from 'react-hot-toast';
import { ChangeRequestStatusPayload } from '../../Types/ChangeRequestStatusPayload';

export function useChangeRequestStatus() {
    const queryClient = useQueryClient();

    const mutate = useMutation({
        mutationFn: ({ requestId, statusId }: ChangeRequestStatusPayload) =>
            updateRequestStatus(requestId, statusId),

        onSuccess: (_, variables) => {
            toast.success('Request status updated successfully');

            queryClient.invalidateQueries({
                queryKey: ['request-id', variables.requestId],
            });

            queryClient.invalidateQueries({
                queryKey: ['client-req-dash'],
            });

            queryClient.invalidateQueries({ queryKey: ['team-users-view'] });
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update request status');
        },
    });
    return mutate;
}
