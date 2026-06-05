import ChangePasswordForm from '../components/ChangePasswordForm';
import { UseChangePasswordForm } from '../Hooks/login/UseChangePasswordForm';

const ChangePassword = () => {
    const { submitChangePasswordForm, serverError } = UseChangePasswordForm();
    return (
        <ChangePasswordForm
            title={'Change Password'}
            subtitle={'Choose a new password'}
            submitText={'Change Password'}
            onSubmit={submitChangePasswordForm}
            serverError={serverError}
        />
    );
};

export default ChangePassword;
