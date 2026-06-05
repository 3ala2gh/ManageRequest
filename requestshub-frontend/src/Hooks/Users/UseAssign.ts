import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
    assignRequestUser,
    AssignRequestUserResponse,
} from '../../api/request/requests';
import { useGetTeamUsers } from '../Teams/useGetTeamUsers';

type ApiErrorResponse = {
    message?: string;
};

export function UseAssign(teamId?: number) {
    const queryClient = useQueryClient();

    const teamUsersQuery = useGetTeamUsers(teamId);

    const assignMutation = useMutation({
        mutationFn: ({
            requestId,
            assigneeUserId,
        }: {
            requestId: number;
            assigneeUserId: number;
        }) => assignRequestUser(requestId, assigneeUserId),
        onSuccess: (res: AssignRequestUserResponse) => {
            toast.success(res?.message || 'Request assigned successfully');
            queryClient.invalidateQueries({ queryKey: ['client-req-dash'] });
            queryClient.invalidateQueries({
                queryKey: ['team-users-view', teamId],
            });
        },
        onError: (error: unknown) => {
            const message =
                (error as ApiErrorResponse)?.message ||
                'Failed to assign request';
            toast.error(message);
        },
    });

    return {
        teamUsers: teamUsersQuery.data ?? [],
        isLoadingTeamUsers: teamUsersQuery.isLoading,
        isErrorTeamUsers: teamUsersQuery.isError,
        assignRequestToUser: assignMutation.mutate,
        isAssigning: assignMutation.isPending,
    };
}
