import { useCallback, useState } from 'react';
import { api } from '../../config/axios.config';
import axios from 'axios';
import { useUser } from '../../context/GetMeContext';
import { setStoredAuthState } from '../../config/auth';

export const UseGetMe = () => {
    const { setUser } = useUser();
    const [serverError, setServerError] = useState('');

    const getMe = useCallback(async () => {
        try {
            const response = await api.get('/auth/getme');

            setStoredAuthState({
                me: response.data,
            });
            setUser(response.data);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const message =
                    error.response?.data?.message ?? 'Something went wrong';
                setServerError(message);
            } else {
                setServerError('Something went wrong');
            }
        }
    }, [setUser]);

    return {
        getMe,
        serverError,
    };
};
