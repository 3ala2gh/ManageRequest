import { useState } from 'react';
import { SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { ChangePasswordFields } from '../../Types/ChangePasswordType';
import axios from 'axios';
import { api } from '../../config/axios.config';
import { UseAuthHook } from './UseAuthHook';

export const UseChangePasswordForm = () => {
    const navigate = useNavigate();
    const [serverError, setServerError] = useState('');
    const { setAuth } = UseAuthHook();

    const submitChangePasswordForm: SubmitHandler<
        ChangePasswordFields
    > = async (data) => {
        try {
            const response = await api.post('auth/change-pass', data);

            setAuth(response.data);

            navigate('/', { replace: true });
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const message =
                    error.response?.data?.message ?? 'Something went wrong';
                setServerError(message);
            } else {
                setServerError('Something went wrong');
            }
        }
    };

    return { serverError, submitChangePasswordForm };
};
