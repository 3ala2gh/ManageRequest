import { SettingFormInput } from '../../schema/Setting/setting.schema';

export const createSettingFormDefaultValues = (): SettingFormInput => {
    return {
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    };
};
