import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { addRequestNote } from '../../api/request/requests';
import { AddRequestNotePayload } from '../../Types/RequestNoteType';

export const useAddRequestNote = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            requestId,
            note,
            mentionedUserIds,
        }: AddRequestNotePayload) =>
            addRequestNote(requestId, note, mentionedUserIds ?? []),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['request-id', variables.requestId],
            });
            toast.success('Note added successfully');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to add note');
        },
    });
};
