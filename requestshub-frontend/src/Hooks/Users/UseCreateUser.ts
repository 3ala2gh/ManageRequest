import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UserFormData } from '../../schema/user/CreateUser.schema';
import { createUser } from '../../api/users/createUser';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export function useCreateUser(
    reset: () => void,
    setGlobalError: React.Dispatch<React.SetStateAction<string | undefined>>,
    setSuccessMessage: React.Dispatch<React.SetStateAction<string | undefined>>,
) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const mutate = useMutation({
        mutationFn: async (data: UserFormData) => {
            return await createUser(data);
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            setSuccessMessage(undefined);
            setGlobalError(error.message);
            toast.error(error.message || 'Failed to create user');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users-manegment'] });
            toast.success('User created successfully');
            navigate('/users-management');
            setGlobalError('');
            reset();
            setSuccessMessage('User created successfully');
        },
    });
    return mutate;
}
