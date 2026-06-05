import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SubmitHandler } from 'react-hook-form';
import { api } from '../../config/axios.config';
import axios from 'axios';
import { ChangePasswordFields } from '../../Types/ChangePasswordType';

type responseStatusType = 'OK' | 'ERROR';

export const UseResetPasswordForm = () => {
    const navigate = useNavigate();
    const [serverError, setServerError] = useState('');
    const [responseStatus, setResponseStatus] = useState<responseStatusType>();
    const [resetToken, setResetToken] = useState<string>('');

    const submitResetPasswordForm: SubmitHandler<ChangePasswordFields> = async (
        data,
    ) => {
        try {
            await api.post('/auth/reset-password', {
                newPassword: data.newPassword,
                confirmNewPassword: data.confirmNewPassword,
                resetToken,
            });
            setResponseStatus('OK');
            navigate('/');
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const message =
                    error.response?.data?.message ?? 'Something went wrong';
                setServerError(message);
            } else {
                setServerError('Something went wrong');
            }
            setResponseStatus('ERROR');
        }
    };

    return {
        submitResetPasswordForm,
        serverError,
        responseStatus,
        setResetToken,
    };
};
