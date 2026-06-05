import { api } from '../../config/axios.config';
import type { SettingFormData } from '../../schema/Setting/setting.schema';

export const changePassword = async (data: SettingFormData) => {
    try {
        const response = await api.patch('/change-password/setting', data);

        return response.data;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        const message = error?.response?.data?.message;

        throw new Error(
            Array.isArray(message)
                ? (message[0] ?? 'Something went wrong')
                : (message ?? 'Something went wrong'),
        );
    }
};
