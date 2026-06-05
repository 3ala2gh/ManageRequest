/* eslint-disable @typescript-eslint/no-explicit-any */
import type { RequestFormData } from '../../schema/Request/request.schema';
import { api } from '../../config/axios.config';
import { OTHER_PAGE_VALUE } from '../../constants/Request/requestConstant';
import { RequestDetails } from '../../Types/RequestDetails';

export type RequestStatus = {
    id: number;
    name: string;
};

export async function submitRequest(data: RequestFormData) {
    const hasOther = data.pages.includes(OTHER_PAGE_VALUE);
    const pageIds = hasOther ? [] : data.pages.filter((page) => page > 0);

    const formData = new FormData();
    formData.append('requestType', data.requestType);
    formData.append('requestTitle', data.requestTitle);
    formData.append('hasOther', String(hasOther));
    pageIds.forEach((pageId) => formData.append('pages', String(pageId)));
    formData.append('priority', data.priority);

    if (data.moreInformation?.trim()) {
        formData.append('moreInformation', data.moreInformation.trim());
    }

    if (data.attachment instanceof File) {
        formData.append('attachment', data.attachment);
    }

    try {
        const response = await api.post('/requests', formData);
        return response.data;
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message || 'Failed to submit request',
        );
    }
}

export async function getRequestID(requestId: number) {
    try {
        const response = await api.get(`/requests/${requestId}`);
        return response.data as RequestDetails;
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message || 'Failed to get request ID',
        );
    }
}

export async function getRequestStatuses() {
    try {
        const response = await api.get('/requests/statuses');
        return response.data as RequestStatus[];
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message || 'Failed to get request statuses',
        );
    }
}

export async function updateRequestStatus(requestId: number, statusId: number) {
    try {
        const response = await api.patch('/requests/status', {
            requestId,
            statusId,
        });
        return response.data;
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message || 'Failed to update request status',
        );
    }
}

export async function addRequestNote(
    requestId: number,
    note: string,
    mentionedUserIds: number[] = [],
) {
    try {
        const response = await api.post(`/requests/${requestId}/notes`, {
            note,
            mentionedUserIds,
        });
        return response.data;
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message || 'Failed to add request note',
        );
    }
}

export async function sendReuestReminder(requestId: number) {
    try {
        const response = await api.post(`/requests/${requestId}/reminder`);
        return response.data as { message: string; recipientsCount: number };
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message || 'Failed to send reminder',
        );
        }
            
            
        }

export type AssignRequestUserResponse = {
    message: string;
    request?: {
        id: number;
        user?: {
            id: number;
            name: string;
        } | null;
    };
};

export async function assignRequestUser(
    requestId: number,
    assigneeUserId: number,
) {
    try {
        const response = await api.patch(`/requests/${requestId}/assign`, {
            assigneeUserId,
        });
        return response.data as AssignRequestUserResponse;
    } catch (error: any) {
        throw new Error(
            error?.response?.data.message || 'Failed to assign request user',
        );
    }
}


