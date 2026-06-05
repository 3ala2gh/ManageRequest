import { useEffect, useMemo, useRef, useState } from 'react';
import type {
    DragEndEvent,
    DragOverEvent,
    DragStartEvent,
} from '@dnd-kit/core';
import { PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { BoardState, ReqDashItem } from '../Types/ReqDashItem';
import { useChangeRequestStatus } from './Request/useChangeRequestStatus';
import { RequestStatus } from '../api/request/requests';

export function useReqDashDnd(
    requests: ReqDashItem[],
    statuses: RequestStatus[],
) {
    const { mutate: changeRequestStatus } = useChangeRequestStatus();
    const boardSyncKey = useMemo(() => {
        const statusKey = statuses.map((status) => status.id).join(',');
        const requestKey = requests
            .map((request) => {
                const statusId = request.status?.id ?? '';
                const assigneeId = request.userId ?? request.user?.id ?? '';
                return `${request.id}:${statusId}:${assigneeId}`;
            })
            .join('|');

        return `${statusKey}__${requestKey}`;
    }, [requests, statuses]);

    const columnIds = useMemo(
        () => statuses.map((status) => status.id),
        [statuses],
    );

    const initialBoard = useMemo<BoardState>(() => {
        const base = statuses.reduce<BoardState>((acc, status) => {
            acc[status.id] = [];
            return acc;
        }, {});

        for (const request of requests) {
            const requestStatusId = request.status?.id;
            if (!requestStatusId) continue;
            if (!base[requestStatusId]) base[requestStatusId] = [];
            base[requestStatusId].push(request);
        }

        return base;
    }, [requests, statuses]);

    const [board, setBoard] = useState<BoardState>(initialBoard);
    const [activeId, setActiveId] = useState<string | null>(null);
    const sourceColumnIdRef = useRef<number | null>(null);
    const syncedBoardKeyRef = useRef(boardSyncKey);

    useEffect(() => {
        if (syncedBoardKeyRef.current === boardSyncKey) {
            return;
        }

        syncedBoardKeyRef.current = boardSyncKey;
        setBoard(initialBoard);
    }, [boardSyncKey, initialBoard]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 2,
            },
        }),
    );

    const cardDndId = (id: number) => `card-${id}`;
    const parseCardId = (dndId: string) => Number(dndId.replace('card-', ''));

    const findColumnByCardDndId = (dndId: string): number | null => {
        for (const columnId of columnIds) {
            const exists = board[columnId]?.some(
                (item) => cardDndId(item.id) === dndId,
            );
            if (exists) return columnId;
        }
        return null;
    };

    const onDragStart = (event: DragStartEvent) => {
        const active = String(event.active.id);
        setActiveId(active);
        sourceColumnIdRef.current = findColumnByCardDndId(active);
    };

    const onDragOver = (event: DragOverEvent) => {
        const active = String(event.active.id);
        const over = event.over ? String(event.over.id) : null;
        if (!over) return;

        const fromColumnId = findColumnByCardDndId(active);
        if (!fromColumnId) return;

        const toColumnId = over.startsWith('col-')
            ? Number(over.replace('col-', ''))
            : findColumnByCardDndId(over);

        if (!toColumnId || fromColumnId === toColumnId) return;

        setBoard((prev) => {
            const fromItems = [...(prev[fromColumnId] ?? [])];
            const toItems = [...(prev[toColumnId] ?? [])];

            const movingIndex = fromItems.findIndex(
                (item) => cardDndId(item.id) === active,
            );
            if (movingIndex === -1) return prev;

            const [movingItem] = fromItems.splice(movingIndex, 1);
            toItems.unshift(movingItem);

            return {
                ...prev,
                [fromColumnId]: fromItems,
                [toColumnId]: toItems,
            };
        });
    };

    const onDragEnd = (event: DragEndEvent) => {
        const active = String(event.active.id);
        const over = event.over ? String(event.over.id) : null;

        setActiveId(null);
        if (!over) {
            sourceColumnIdRef.current = null;
            return;
        }

        const sourceColumnId =
            sourceColumnIdRef.current ?? findColumnByCardDndId(active);
        if (!sourceColumnId) {
            sourceColumnIdRef.current = null;
            return;
        }

        const targetColumnId = over.startsWith('col-')
            ? Number(over.replace('col-', ''))
            : findColumnByCardDndId(over);

        sourceColumnIdRef.current = null;

        if (!targetColumnId) return;

        if (sourceColumnId !== targetColumnId) {
            const requestId = parseCardId(active);

            setBoard((prev) => {
                const currentColumnId = columnIds.find((columnId) =>
                    prev[columnId]?.some(
                        (item) => cardDndId(item.id) === active,
                    ),
                );

                if (!currentColumnId) return prev;

                const fromItems = [...(prev[currentColumnId] ?? [])];
                const toItems = [...(prev[targetColumnId] ?? [])];

                const movingIndex = fromItems.findIndex(
                    (item) => cardDndId(item.id) === active,
                );
                if (movingIndex === -1) return prev;

                const [movingItem] = fromItems.splice(movingIndex, 1);
                const updatedMovingItem = {
                    ...movingItem,
                    status: {
                        ...(movingItem.status ?? {}),
                        id: targetColumnId,
                        name:
                            statuses.find(
                                (status) => status.id === targetColumnId,
                            )?.name ?? movingItem.status?.name,
                    },
                };

                if (currentColumnId === targetColumnId) {
                    return {
                        ...prev,
                        [targetColumnId]: [
                            ...fromItems.slice(0, movingIndex),
                            updatedMovingItem,
                            ...fromItems.slice(movingIndex),
                        ],
                    };
                }

                toItems.unshift(updatedMovingItem);

                return {
                    ...prev,
                    [currentColumnId]: fromItems,
                    [targetColumnId]: toItems,
                };
            });

            changeRequestStatus(
                { requestId, statusId: targetColumnId },
                {
                    onError: () => {
                        setBoard(initialBoard);
                    },
                },
            );

            return;
        }

        const oldIndex = board[sourceColumnId].findIndex(
            (item) => cardDndId(item.id) === active,
        );
        const newIndex = board[sourceColumnId].findIndex(
            (item) => cardDndId(item.id) === over,
        );

        if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;

        setBoard((prev) => ({
            ...prev,
            [sourceColumnId]: arrayMove(
                prev[sourceColumnId],
                oldIndex,
                newIndex,
            ),
        }));
    };

    return {
        board,
        activeId,
        sensors,
        onDragStart,
        onDragOver,
        onDragEnd,
        cardDndId,
        parseCardId,
    };
}
