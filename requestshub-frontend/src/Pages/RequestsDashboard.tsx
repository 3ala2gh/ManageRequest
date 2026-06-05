import { useCallback, useMemo, useState } from 'react';
import { useDebounce } from 'use-debounce';
import ErrorMessage from '../components/SharedComponents/ErrorMessage';
import Loader from '../components/SharedComponents/Loader';
import { useClientRequests } from '../Hooks/useClientRequests';
import ReqDashFilter from '../components/ReqDash/reqDashFilter';
import ReqDashBoardDnd from '../components/ReqDash/dnd';
import { ReqDashSortDirection } from '../api/users/usersRequests';

export default function RequestsDashboard() {
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');
    const [priority, setPriority] = useState('');
    const [sortDirection, setSortDirection] =
        useState<ReqDashSortDirection>('asc');
    const [debouncedSearch] = useDebounce(search, 600);
    const {
        data,
        isPending,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetching,
    } = useClientRequests({
        priority,
        search: debouncedSearch,
        sortDirection,
        type,
    });
    const requests = useMemo(
        () => data?.pages.flatMap((page) => page.requests) ?? [],
        [data],
    );
    const statusCounts = useMemo(
        () => data?.pages[0]?.statusCounts ?? [],
        [data],
    );
    const handleLoadMore = useCallback(() => {
        if (!isFetchingNextPage && hasNextPage) {
            void fetchNextPage();
        }
    }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

    return (
        <div className="flex h-full min-h-0 flex-col overflow-hidden">
            <div className="mb-6 flex flex-col gap-2 text-left">
                <div className="flex flex-col gap-1">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                        Requests Dashboard
                    </h1>

                    <p className="max-w-xl text-base text-gray-500">
                        Track, filter, and manage your client&apos;s requests in
                        one place.
                    </p>
                </div>
            </div>
            <ReqDashFilter
                priority={priority}
                search={search}
                sortDirection={sortDirection}
                type={type}
                onPriorityChange={setPriority}
                onSearchChange={setSearch}
                onSortDirectionChange={setSortDirection}
                onTypeChange={setType}
            />

            <div className="flex-1 min-h-0 overflow-hidden">
                {isError ? (
                    <div className="absolute left-2/4 top-2/4">
                        <ErrorMessage
                            error="Failed to load requests"
                            Textcolor="text-red-500"
                            borderColor="text-red-300"
                        />
                    </div>
                ) : isPending && requests.length === 0 ? (
                    <Loader />
                ) : (
                    <>
                        {isFetching && !isFetchingNextPage && (
                            <div className="mb-3">
                                <Loader />
                            </div>
                        )}

                        <ReqDashBoardDnd
                            requests={requests}
                            statusCounts={statusCounts}
                            hasNextPage={hasNextPage}
                            isFetchingNextPage={isFetchingNextPage}
                            onLoadMore={handleLoadMore}
                        />
                    </>
                )}
            </div>
        </div>
    );
}
