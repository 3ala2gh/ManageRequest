/* eslint-disable @typescript-eslint/no-explicit-any */
import { SubmitHandler } from 'react-hook-form';
import { LoginFieldsType } from '../../Types/LoginType';
import { api } from '../../config/axios.config';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';
import { Roles } from '../../Enums/Roles';
import { UseAuthHook } from './UseAuthHook';

export const UseLoginSubmitForm = () => {
    const navigate = useNavigate();
    const [serverError, setServerError] = useState('');

    const { setAuth } = UseAuthHook();

    const submitForm: SubmitHandler<LoginFieldsType> = async (data) => {
        try {
            const response = await api.post('/auth/login', data);

            setAuth(response.data);

            if (
                (response.data.role as Roles) === Roles.CLIENT &&
                response.data.isFirstLogin
            ) {
                navigate('/change-password');
            } else {
                navigate('/');
            }
        } catch (error: any) {
            console.log(error);

            if (axios.isAxiosError(error)) {
                const message =
                    error.response?.data?.message ?? 'Something went wrong';
                setServerError(message);
            } else {
                setServerError('Something went wrong');
            }
        }
    };

    return { submitForm, serverError };
};
