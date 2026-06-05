import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { api } from '../../config/axios.config';
import { useState } from 'react';
import { TeamPayload } from '../../Types/Teams Management/TeamPayloadType';
import { UpdateTeamPayload } from '../../Types/Teams Management/UpdateTeamPayloadType';

const extractErrorMessage = (error: unknown) => {
    if (!axios.isAxiosError(error)) {
        return 'An unexpected error occurred';
    }

    const payloadMessage = error.response?.data?.message;

    if (Array.isArray(payloadMessage)) {
        return String(payloadMessage[0] ?? error.message);
    }

    if (typeof payloadMessage === 'string' && payloadMessage.trim()) {
        return payloadMessage;
    }

    return error.message;
};

export function UseCreatePod() {
    const [apiError, setApiError] = useState<string>('');
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: async (formData: TeamPayload) => {
            try {
                const response = await api.post(`teams/create-Team`, formData);
                return response.data;
            } catch (error) {
                throw new Error(extractErrorMessage(error));
            }
        },

        onSuccess: async () => {
            setApiError('');
            await queryClient.invalidateQueries({ queryKey: ['user-teams'] });
            await queryClient.invalidateQueries({
                queryKey: ['teams-management'],
            });
        },
        onError: (e: Error) => {
            setApiError(e.message);
        },
    });
    return {
        createPod: mutation.mutate,
        isPending: mutation.isPending,
        apiError,
        setApiError,
    };
}

export function UseUpdatePod() {
    const [apiError, setApiError] = useState<string>('');
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (formData: UpdateTeamPayload) => {
            try {
                const response = await api.patch(`teams/update-Team`, formData);
                return response.data;
            } catch (error) {
                throw new Error(extractErrorMessage(error));
            }
        },
        onSuccess: async () => {
            setApiError('');
            await queryClient.invalidateQueries({ queryKey: ['user-teams'] });
            await queryClient.invalidateQueries({
                queryKey: ['teams-management'],
            });
        },
        onError: (e: Error) => {
            setApiError(e.message);
        },
    });

    return {
        updatePod: mutation.mutate,
        isPending: mutation.isPending,
        apiError,
        setApiError,
    };
}
