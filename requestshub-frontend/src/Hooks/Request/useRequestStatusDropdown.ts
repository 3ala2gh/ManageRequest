import { useEffect, useRef, useState } from 'react';
import { RequestDetails } from '../../Types/RequestDetails';
import { useChangeRequestStatus } from './useChangeRequestStatus';
import { useRequestStatuses } from './useRequestStatuses';

export type StatusOption = {
    id: number;
    name: string;
};

const getRequestStatus = (
    statusId: number,
    currentStatusName?: string,
    statusOptions: StatusOption[] = [],
): StatusOption => {
    const statusName =
        currentStatusName ??
        statusOptions.find((status) => status.id === statusId)?.name ??
        'Unknown';

    return {
        id: statusId,
        name: statusName,
    };
};

export const useRequestStatusDropdown = (request: RequestDetails) => {
    const { mutate, isPending: isChangingStatus } = useChangeRequestStatus();

    const { data: requestStatuses = [], isLoading: isLoadingStatuses } =
        useRequestStatuses();

    const requestStatusId = request.status?.id ?? request.statusId ?? 1;
    const requestStatusName = request.status?.name;

    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<StatusOption>(
        getRequestStatus(requestStatusId, requestStatusName, requestStatuses),
    );
    const statusDropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        setSelectedStatus(
            getRequestStatus(
                requestStatusId,
                requestStatusName,
                requestStatuses,
            ),
        );
    }, [requestStatusId, requestStatusName, requestStatuses]);

    useEffect(() => {
        if (!isStatusOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (
                statusDropdownRef.current &&
                !statusDropdownRef.current.contains(target)
            ) {
                setIsStatusOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside, true);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside, true);
    }, [isStatusOpen]);

    const handleStatusSelect = (nextStatus: StatusOption) => {
        setIsStatusOpen(false);
        if (nextStatus.id === selectedStatus.id) return;

        const previousStatus = selectedStatus;
        setSelectedStatus(nextStatus);

        mutate(
            { requestId: request.id, statusId: nextStatus.id },
            {
                onError: () => {
                    setSelectedStatus(previousStatus);
                },
            },
        );
    };

    return {
        handleStatusSelect,
        isChangingStatus,
        isLoadingStatuses,
        isStatusOpen,
        selectedStatus,
        setIsStatusOpen,
        statusDropdownRef,
        statusOptions: requestStatuses,
    };
};
