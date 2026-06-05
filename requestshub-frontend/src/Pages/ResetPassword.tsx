import { Navigate, useSearchParams } from 'react-router-dom';
import ChangePasswordForm from '../components/ChangePasswordForm';
import { UseResetPasswordForm } from '../Hooks/login/UseResetPasswordForm';
import { useEffect } from 'react';

const ResetPassword = () => {
    const { submitResetPasswordForm, serverError, setResetToken } =
        UseResetPasswordForm();

    const [searchParams] = useSearchParams();
    const resetToken = searchParams.get('resetToken');

    useEffect(() => {
        if (resetToken) {
            setResetToken(resetToken);
        }
    }, [resetToken, setResetToken]);

    if (!resetToken) {
        return <Navigate to="/login" replace />;
    }

    return (
        <ChangePasswordForm
            title={'Reset Password'}
            subtitle={'Enter your new password'}
            submitText={'Reset Password'}
            onSubmit={submitResetPasswordForm}
            serverError={serverError}
        />
    );
};

export default ResetPassword;
