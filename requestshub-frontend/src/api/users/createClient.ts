import { api } from '../../config/axios.config';
import { ClientFormData } from '../../schema/user/CreateClient.schema';

export const createClient = async (data: ClientFormData) => {
    try {
        const res = await api.post('/user/create-client', data, {
            withCredentials: true,
        });

        return res.data;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        const message = Array.isArray(error?.response?.data?.message)
            ? error.response.data.message.join(', ')
            : error?.response?.data?.message;

        throw new Error(message || 'Something went wrong');
    }
};
