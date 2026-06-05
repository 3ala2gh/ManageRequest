import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ResetPasswordRequestType } from '../../Types/ResetPasswordRequestType';
import { SubmitHandler } from 'react-hook-form';
import { api } from '../../config/axios.config';
import axios from 'axios';

type responseStatusType = 'OK' | 'ERROR';

export const UseResetPasswordRequestForm = () => {
    const navigate = useNavigate();
    const [serverError, setServerError] = useState('');
    const [responseStatus] = useState<responseStatusType>();
    const [serverMessage] = useState('');

    const submitResetPasswordRequestForm: SubmitHandler<
        ResetPasswordRequestType
    > = async (data) => {
        try {
            await api.post('/auth/request-reset-password', data);
            navigate('/reset-password-response', {
                state: {
                    status: 'OK',
                    message: 'Email sent successfully',
                },
            });
        } catch (error) {
            let message: string;
            if (axios.isAxiosError(error)) {
                message =
                    error.response?.data?.message ?? 'Something went wrong';
                navigate('/reset-password-response', {
                    state: {
                        status: 'ERROR',
                        message,
                    },
                });
            } else {
                navigate('/reset-password-response', {
                    state: {
                        status: 'ERROR',
                        message: 'Something Went Wrong',
                    },
                });
            }
        }
    };

    return {
        submitResetPasswordRequestForm,
        serverError,
        responseStatus,
        serverMessage,
        setServerError,
    };
};
