import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { createSettingFormDefaultValues } from '../../constants/Setting/defaultSettingValues';
import settingSchema, {
    SettingFormData,
    SettingFormInput,
} from '../../schema/Setting/setting.schema';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { changePassword } from '../../api/setting/setting.api';
import toast from 'react-hot-toast';

type Params = { onPasswordChangedSuccess?: () => void };

const useSettingForm = ({ onPasswordChangedSuccess }: Params = {}) => {
    const [serverError, setServerError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const form = useForm<SettingFormInput, null, SettingFormData>({
        resolver: zodResolver(settingSchema),
        defaultValues: createSettingFormDefaultValues(),
    });

    const mutation = useMutation({
        mutationFn: async (data: SettingFormData) => changePassword(data),
        onSuccess: (response) => {
            setServerError('');
            setSuccessMessage(
                response?.message ?? 'Password updated successfully',
            );
            form.reset(createSettingFormDefaultValues());
            toast.success('Password Updated Successfully', {
                duration: 3000,
                style: {
                    fontSize: '19px',
                    padding: '16px, 24px',
                },
            });
            onPasswordChangedSuccess?.();
        },
        onError: (error) => {
            setSuccessMessage('');
            setServerError(
                error instanceof Error ? error.message : 'Something went wrong',
            );
        },
    });

    const submitSettingForm: SubmitHandler<SettingFormData> = (data) => {
        setServerError('');
        setSuccessMessage('');
        mutation.mutate(data);
    };

    const clearFeedback = () => {
        setServerError('');
        setSuccessMessage('');
    };

    return {
        ...form,
        submitSettingForm,
        isSubmitting: mutation.isPending,
        serverError,
        successMessage,
        clearFeedback,
    };
};

export default useSettingForm;
