import toast from 'react-hot-toast';
import { RequestDetails } from '../../Types/RequestDetails';
import { useRequestStatusDropdown } from './useRequestStatusDropdown';
import { useReqReminder } from './useReqReminder';

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];

const getAttachmentUrl = (path: string) => {
    const apiBaseUrl = import.meta.env.VITE_API_URL as string;
    const serverBaseUrl = apiBaseUrl.replace(/\/api\/?$/, '');
    const normalizedPath = path.replace(/^\/+/, '');

    return `${serverBaseUrl}/${normalizedPath}`;
};

const getAttachment = (request: RequestDetails) => {
    if (!request.attachment || !request.attachmentOriginalName) return null;

    const filename = request.attachmentOriginalName.toLowerCase();
    const isImage = IMAGE_EXTENSIONS.some((extension) =>
        filename.endsWith(extension),
    );
    return {
        isImage,
        name: request.attachmentOriginalName,
        url: getAttachmentUrl(request.attachment),
    };
};

export const useRequirementsForm = (request: RequestDetails) => {
    const { mutate: sendReminder, isPending: isSendingReminder } =
        useReqReminder();
    const statusDropdown = useRequestStatusDropdown(request);

    const handleSendReminder = () => {
        sendReminder(
            { requestId: request.id },
            {
                onSuccess: (res) => {
                    toast.success(
                        res?.recipientsCount
                            ? `Reminder sent to ${res.recipientsCount} team members`
                            : 'Reminder sent successfully',
                    );
                },
                onError: (error) => {
                    toast.error(error.message || 'Failed to send reminder');
                },
            },
        );
    };

    return {
        attachment: getAttachment(request),
        handleSendReminder,
        isSendingReminder,
        pages: request.pages ?? [],
        ...statusDropdown,
        teamMembers: request.client.team?.users ?? [],
        teamName: request.client.team?.name ?? '-',
    };
};
