import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { api } from '../config/axios.config';
import RequestsTable from '../components/ClientDashboardComponents/clientReqTable';
import SearchBar from '../components/ClientDashboardComponents/searchBar';
import RequestModal from '../components/request/RequestModal';
import { useQuery } from '@tanstack/react-query';
import ErrorMessage from '../components/SharedComponents/ErrorMessage';
import ClientDashPagenation from '../components/ClientDashboardComponents/clientDashPagenation';
import { PERMISSIONS } from '../constants/permissions';
import { useAuth } from '../Hooks/useAuth';

function ClientDashboard() {
    const [search, setSearch] = useState('');
    const [debouncedSearch] = useDebounce(search, 500);
    const [type, setType] = useState('');
    const [open, setOpen] = useState(false);
    const [pageNumber, setPageNumber] = useState(1);
    const [priority, setPriority] = useState('');
    const [pageSize, setPageSize] = useState(10);
    const { permissions } = useAuth();
    const permissionSet = new Set(permissions ?? []);
    const canCreateRequest = permissionSet.has(PERMISSIONS.CREATE_REQUEST);

    const pageSizeOptions = [5, 10, 20, 50];

    const handleChangePageNumber = (page: number) => {
        setPageNumber(page);
    };

    const { data, isLoading, isError } = useQuery({
        queryKey: [
            'client-requests',
            { debouncedSearch, type, priority, pageNumber, pageSize },
        ], // if any of this change , will fetch
        queryFn: async () => {
            const params: {
                search?: string;
                type?: string;
                priority?: string;
                pageNumber: number;
                pageSize: number;
            } = {
                pageNumber,
                pageSize,
            };

            if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
            if (type.trim()) params.type = type.trim().toUpperCase();
            if (priority.trim())
                params.priority = priority.trim().toUpperCase();

            const res = await api.get('/requests/me', { params });

            return {
                requests: Array.isArray(res.data.requests)
                    ? res.data.requests
                    : [],
                hasNextPage: Boolean(res.data.hasNextPage),
            };
        },
        retry: false,
    });

    return (
        <div>
            <div className="mb-6 flex justify-between items-start">
                <div className="flex flex-col items-start text-left">
                    <h1 className="text-3xl font-bold leading-tight">
                        Client Requests
                    </h1>
                    <p className="mt-1 self-start text-left text-base text-gray-500">
                        Overview Your requests
                    </p>
                </div>
                <div className="relative flex gap-3">
                    {canCreateRequest && (
                        <button
                            onClick={() => setOpen(true)}
                            className="bg-gray-900 w-fit px-4 py-3 text-white rounded-2xl cursor-pointer capitalize font-bold"
                        >
                            + Submit Request
                        </button>
                    )}

                    <RequestModal
                        isOpen={open}
                        onClose={() => setOpen(false)}
                    />
                </div>
            </div>

            <div className="mb-4">
                <SearchBar
                    search={search}
                    onSearch={(value) => {
                        setSearch(value);
                        setPageNumber(1);
                    }}
                    onTypeChange={(value) => {
                        setType(value);
                        setPageNumber(1);
                    }}
                    onPriorityChange={(value) => {
                        setPriority(value);
                        setPageNumber(1);
                    }}
                />
            </div>

            {isLoading ? (
                <p>Loading...</p>
            ) : isError ? (
                <div className="absolute left-2/4 top-2/4">
                    <ErrorMessage
                        error="Failed to load requests"
                        Textcolor="text-red-500"
                        borderColor="text-red-300"
                    />
                </div>
            ) : (
                <div className="flex min-h-130 flex-col">
                    <div className="flex-1 overflow-auto">
                        <RequestsTable
                            requests={data?.requests ?? []}
                            pageSize={pageSize}
                            pageSizeOptions={pageSizeOptions}
                            onPageSizeChange={(value) => {
                                setPageSize(value);
                                setPageNumber(1);
                            }}
                        />
                    </div>

                    <div className="flex justify-center py-4">
                        <ClientDashPagenation
                            page={pageNumber}
                            hasNextPage={Boolean(data?.hasNextPage)}
                            onPageChange={handleChangePageNumber}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default ClientDashboard;
