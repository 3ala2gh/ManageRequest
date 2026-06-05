import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import Loader from '../components/SharedComponents/Loader';
import ErrorMessage from '../components/SharedComponents/ErrorMessage';
import { useAuditLogs } from '../Hooks/useAuditLogs';
import { useSendDailyActivitySummary } from '../Hooks/useSendDailyActivitySummary';
import LoggerDashboardFilter from '../components/LoggerDashboardComponents/LoggerDashboardFilter';
import ActivityTimeline from '../features/logger-dashboard/components/ActivityTimeline';
import PaginationControls from '../components/SharedComponents/PaginationControls';

export default function LoggerDashboard() {
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [action, setAction] = useState('');
    const [search, setSearch] = useState('');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [debouncedSearch] = useDebounce(search, 400);
    const searchText = debouncedSearch.trim();
    const { mutate: sendDailySummary, isPending: isSendingSummary } =
        useSendDailyActivitySummary();

    const { data, isLoading, isError } = useAuditLogs({
        page,
        pageSize,
        action: action || undefined,
        search: searchText || undefined,
        sortDirection,
    });

    const rows = data?.data ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const hasActiveFilters = !!action || !!searchText;

    return (
        <>
            <div className="mb-8 flex items-start justify-between">
                <div className="flex flex-col items-start text-left">
                    <h1 className="text-3xl font-bold leading-tight">
                        Logger Dashboard
                    </h1>
                    <p className="mt-1 text-base text-gray-500">
                        View logger information and activities
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => sendDailySummary()}
                    disabled={isSendingSummary}
                    className="bg-gray-900 w-fit px-4 py-3 text-white rounded-2xl cursor-pointer capitalize font-bold"
                >
                    {isSendingSummary
                        ? 'Sending Daily Summary...'
                        : 'Send Summary Email'}
                </button>
            </div>

            <LoggerDashboardFilter
                action={action}
                search={search}
                sortDirection={sortDirection}
                onActionChange={(value) => {
                    setAction(value);
                    setPage(1);
                }}
                onSearchChange={(value) => {
                    setSearch(value);
                    setPage(1);
                }}
                onSortDirectionChange={(value) => {
                    setSortDirection(value);
                    setPage(1);
                }}
                onClear={() => {
                    setAction('');
                    setSearch('');
                    setSortDirection('desc');
                    setPage(1);
                }}
            />

            {isLoading ? (
                <Loader />
            ) : isError ? (
                <ErrorMessage
                    error="Failed to load audit logs"
                    Textcolor="text-red-500"
                    borderColor="text-red-300"
                />
            ) : (
                <ActivityTimeline
                    rows={rows}
                    hasActiveFilters={hasActiveFilters}
                />
            )}

            <PaginationControls
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
            />
        </>
    );
}
