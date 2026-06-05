/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '../../api/users/createClient';
import { ClientFormData } from '../../schema/user/CreateClient.schema';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export function useCreateClient({
    setSelectedPages,
    reset,
    setError,
    setGlobalError,
    setSuccessMessage,
}: {
    setSelectedPages: React.Dispatch<React.SetStateAction<string[]>>;
    reset: () => void;
    setError: any;
    setGlobalError: React.Dispatch<React.SetStateAction<string | undefined>>;
    setSuccessMessage: React.Dispatch<React.SetStateAction<string | undefined>>;
}) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const mutation = useMutation({
        mutationFn: async (data: ClientFormData) => {
            return await createClient(data);
        },

        onError: (error: any) => {
            setSuccessMessage(undefined);

            if (error.message === 'Email already exists') {
                setError('email', {
                    type: 'server',
                    message: 'Email already exists',
                });
                return;
            }

            setGlobalError(error.message);
            toast.error(error.message || 'Failed to create client');
        },

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });

            toast.success('Client created successfully');
            navigate('/client-management');

            setGlobalError('');
            reset();
            setSelectedPages([]);
            setSuccessMessage('Client created successfully');
        },
    });

    return mutation;
}
