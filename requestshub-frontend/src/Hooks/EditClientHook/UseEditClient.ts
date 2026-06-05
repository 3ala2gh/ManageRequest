import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UpdateClientFormData } from '../../schema/user/updateClientSchema';
import { useState } from 'react';
import { api } from '../../config/axios.config';
import axios from 'axios';

export function useEditClient() {
    const queryClient = useQueryClient();
    const [apiError, setApiError] = useState<string>('');

    const mutation = useMutation({
        mutationFn: async ({
            formData,
            clientId,
        }: {
            formData: UpdateClientFormData;
            clientId: number;
        }) => {
            try {
                // get token from api instance config
                const response = await api.patch(
                    `user/update-client/${clientId}`,
                    formData,
                );
                return response.data;
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    const message =
                        error.response?.data?.message || error.message;
                    throw new Error(message);
                }

                throw new Error('An unexpected error occurred');
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            setApiError('');
        },
        onError: (e: Error) => {
            setApiError(e.message);
        },
    });

    return {
        updateClient: mutation.mutate,
        isPending: mutation.isPending,
        apiError,
        setApiError,
    };
}
