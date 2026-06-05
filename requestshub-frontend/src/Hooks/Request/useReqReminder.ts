import { useMutation } from '@tanstack/react-query';
import { sendReuestReminder } from '../../api/request/requests';

export const useReqReminder = () => {
    return useMutation({
        mutationFn: ({ requestId }: { requestId: number }) =>
            sendReuestReminder(requestId),
    });
};
