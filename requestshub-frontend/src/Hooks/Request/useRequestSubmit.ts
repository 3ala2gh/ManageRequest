import type { SubmitHandler, UseFormReset } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { submitRequest } from '../../api/request/requests';
import { createRequestFormDefaultValues } from '../../constants/Request/defaultRequestValues';
import type {
    RequestFormData,
    RequestFormInput,
} from '../../schema/Request/request.schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
type Params = {
    onClose: () => void;

    reset: UseFormReset<RequestFormInput>;
    clearFileInput: () => void;
};
export function useRequestSubmit({ onClose, reset, clearFileInput }: Params) {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: async (data: RequestFormData) => submitRequest(data),
        onSuccess: async () => {
            toast.success('Request added successfully', {
                style: {
                    fontSize: '19px',
                    padding: '16px 24px',
                },
                duration: 3000,
            });
            reset(createRequestFormDefaultValues());
            clearFileInput();
            queryClient.invalidateQueries({ queryKey: ['client-requests'] });
            onClose();
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : 'Failed to submit request, please try again';
            toast.error(message, {
                style: {
                    fontSize: '19px',
                    padding: '16px 24px',
                },
                duration: 3000,
            });
        },
    });

    const handleSubmitRequest: SubmitHandler<RequestFormData> = (data) => {
        mutation.mutate(data);
    };

    return {
        isSubmitting: mutation.isPending,
        submitError:
            mutation.error instanceof Error ? mutation.error.message : null,
        handleSubmitRequest,
    };
}
