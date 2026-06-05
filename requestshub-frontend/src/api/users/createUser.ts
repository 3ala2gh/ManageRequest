import { api } from '../../config/axios.config';
import { UserFormData } from '../../schema/user/CreateUser.schema';

export const createUser = async (data: UserFormData) => {
    try {
        const res = await api.post('/user/create-user', data, {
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