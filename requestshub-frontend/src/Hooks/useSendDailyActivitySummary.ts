import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
    DailyActivitySummaryResponse,
    sendDailyActivitySummaryEmail,
} from '../api/auditLog/auditLog';

export function useSendDailyActivitySummary() {
    return useMutation<DailyActivitySummaryResponse>({
        mutationFn: () => sendDailyActivitySummaryEmail(),
        onSuccess: (data) => {
            toast.success(data.message || 'Daily summary sent successfully');
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                'Failed to send daily summary';
            toast.error(message);
        },
    });
}
