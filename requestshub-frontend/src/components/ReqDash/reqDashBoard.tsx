import { useEffect, useRef } from 'react';
import { RequestStatusCount } from '../../Types/ClientRequestsDtoType';
import { BoardState } from '../../Types/ReqDashItem';
import { RequestStatus } from '../../api/request/requests';
import ReqDashColumn from './reqDashColumn';

type Props = {
    board: BoardState;
    cardDndId: (id: number) => string;
    columns: RequestStatus[];
    statusCounts: RequestStatusCount[];
    hasNextPage?: boolean;
    isFetchingNextPage: boolean;
    onLoadMore: () => void;
    onRequestClick: (requestId: number) => void;
};

export default function ReqDashBoard({
    board,
    cardDndId,
    columns,
    statusCounts,
    hasNextPage,
    isFetchingNextPage,
    onLoadMore,
    onRequestClick,
}: Props) {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const root = scrollContainerRef.current;
        const sentinel = sentinelRef.current;

        if (!root || !sentinel || !hasNextPage) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry?.isIntersecting && !isFetchingNextPage) {
                    onLoadMore();
                }
            },
            {
                root,
                rootMargin: '200px',
                threshold: 0.1,
            },
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [hasNextPage, isFetchingNextPage, onLoadMore]);

    return (
        <div
            ref={scrollContainerRef}
            className="reqdash-scrollbar h-full min-h-0 w-full max-w-full overflow-auto pt-5 pb-2 [scrollbar-gutter:stable_both-edges]"
        >
            <div className="flex min-w-max min-h-full items-stretch gap-4 pb-4">
                {columns.map((col) => (
                    <ReqDashColumn
                        key={col.id}
                        columnId={col.id}
                        title={col.name}
                        items={board[col.id] ?? []}
                        totalCount={
                            statusCounts.find(
                                (statusCount) => statusCount.statusId === col.id,
                            )?.count ?? 0
                        }
                        cardDndId={cardDndId}
                        onRequestClick={onRequestClick}
                    />
                ))}
            </div>
            <div ref={sentinelRef} className="h-1 w-full" />
            {isFetchingNextPage && (
                <div className="pb-4 text-center text-sm text-gray-500">
                    Loading more requests...
                </div>
            )}
        </div>
    );
}
