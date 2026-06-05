import axios from 'axios';
import { api } from '../../config/axios.config';

export const resend = async (email: string) => {
    try {
        const res = await api.post('/mail/resend-invitation-email', {
            email,
        });

        //
        return res.data ?? null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        //  Axios error handling
        if (axios.isAxiosError(error)) {
            console.log('Axios error:', error.response);

            throw new Error(
                error.response?.data?.message ||
                    error.response?.data ||
                    'Failed to resend email',
            );
        }

        // unknown error
        console.log('Unknown error:', error);
        throw new Error('Something went wrong');
    }
};
