import { useEffect } from 'react';
import { api } from '../config/axios.config';
import { UseAuthHook } from '../Hooks/login/UseAuthHook';
import { useNavigate } from 'react-router-dom';

export const CheckResetToken = () => {
    const navigate = useNavigate();
    const { setAuth } = UseAuthHook();

    useEffect(() => {
        const checkResetTokenRequest = async () => {
            try {
                const params = new URLSearchParams(window.location.search);
                const resetToken = params.get('resetToken');

                if (!resetToken) {
                    navigate('/login', { replace: true });
                    return;
                }

                const response = await api.post('/auth/check-reset-token', {
                    resetToken,
                });

                setAuth(response.data);
                navigate('/change-password', { replace: true });
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
            } catch (error) {
                navigate('/login', { replace: true });
            }
        };

        checkResetTokenRequest();
    }, [navigate, setAuth]);

    return null;
};
