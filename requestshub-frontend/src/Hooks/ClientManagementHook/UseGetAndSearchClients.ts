import { useQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import { api } from '../../config/axios.config';
import axios from 'axios';

export function UseGetAndSearchClient(
    searchInput: string,
    pageNumber: number,
    PageSize: number,
) {
    const [debouncedSearch] = useDebounce(searchInput, 500);

    const {
        data: clients,
        isLoading,
        isError,
        error,
        isFetching,
    } = useQuery({
        queryKey: [
            'clients',
            { searchInput: debouncedSearch, pageNumber, PageSize },
        ],

        queryFn: async () => {
            try {
                // get token from api instance config
                const response = await api.get(`/user/search-clients`, {
                    params: {
                        searchInput: debouncedSearch,
                        pageNumber: pageNumber,
                        pageSize: PageSize,
                    },
                });

                return response.data;
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    const message =
                        error.response?.data?.message || error.message;
                    throw new Error(message);
                }
                throw new Error('An unexpected error occurred');
            }
        },

        staleTime: 90_000,
        retry: false,
        enabled: debouncedSearch.length >= 0,
    });

    return { clients, isLoading, isError, error, isFetching };
}
