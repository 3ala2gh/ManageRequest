import { DndContext } from '@dnd-kit/core';
import { useMemo, useState } from 'react';
import ReqDashBoard from './reqDashBoard';

import { useReqDashDnd } from '../../Hooks/useReqDashDnd';
import { useRequestStatuses } from '../../Hooks/Request/useRequestStatuses';
import { RequestStatusCount } from '../../Types/ClientRequestsDtoType';
import { ReqDashItem } from '../../Types/ReqDashItem';
import RequirementsModal from '../request/form/RequirementsModal';

type Props = {
    requests: ReqDashItem[];
    statusCounts: RequestStatusCount[];
    hasNextPage?: boolean;
    isFetchingNextPage: boolean;
    onLoadMore: () => void;
};

export default function ReqDashBoardDnd({
    requests,
    statusCounts,
    hasNextPage,
    isFetchingNextPage,
    onLoadMore,
}: Props) {
    const [selectedRequestId, setSelectedRequestId] = useState<number | null>(
        null,
    );
    const { data: statusesData, isError: isStatusesError } =
        useRequestStatuses();
    const statuses = useMemo(() => statusesData ?? [], [statusesData]);

    const { board, sensors, onDragStart, onDragOver, onDragEnd, cardDndId } =
        useReqDashDnd(requests, statuses);

    if (isStatusesError) {
        return (
            <p className="mt-5 text-sm text-red-500">
                Failed to load request statuses.
            </p>
        );
    }

    return (
        <>
            <DndContext
                sensors={sensors}
                onDragStart={onDragStart}
                onDragOver={onDragOver}
                onDragEnd={onDragEnd}
            >
                <ReqDashBoard
                    board={board}
                    cardDndId={cardDndId}
                    columns={statuses}
                    onRequestClick={setSelectedRequestId}
                    statusCounts={statusCounts}
                    hasNextPage={hasNextPage}
                    isFetchingNextPage={isFetchingNextPage}
                    onLoadMore={onLoadMore}
                />
            </DndContext>

            {selectedRequestId !== null && (
                <RequirementsModal
                    isOpen={selectedRequestId !== null}
                    onClose={() => setSelectedRequestId(null)}
                    requestId={selectedRequestId}
                />
            )}
        </>
    );
}
