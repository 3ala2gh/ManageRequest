import { useMemo, useState } from 'react';
import type { UseFormSetValue, UseFormWatch } from 'react-hook-form';
import type { RequestPageOption } from '../../components/request/form/PagesField';
import {
    OTHER_PAGE_LABEL,
    OTHER_PAGE_VALUE,
} from '../../constants/Request/requestConstant';
import type { RequestFormInput } from '../../schema/Request/request.schema';
import { useClientPages } from './useClientPages';
import { usePagesSelection } from './usePagesSelection';

export const useRequestPagesState = (
    watch: UseFormWatch<RequestFormInput>,
    setValue: UseFormSetValue<RequestFormInput>,
) => {
    const [isPagesOpen, setIsPagesOpen] = useState(false);
    const { selectedPages, togglePage } = usePagesSelection(watch, setValue);
    const {
        data: clientPagesPayload,
        isLoading: isLoadingClientPages,
        error: clientPagesError,
    } = useClientPages();

    const pageOptions = useMemo<readonly RequestPageOption[]>(() => {
        const assignedPages = clientPagesPayload?.pages ?? [];
        const assignedPageOptions = assignedPages.map((page) => ({
            value: page.id,
            label: page.name,
        }));

        return [
            { value: OTHER_PAGE_VALUE, label: OTHER_PAGE_LABEL },
            ...assignedPageOptions,
        ];
    }, [clientPagesPayload]);

    const placeholderText =
        selectedPages.length === 0
            ? isLoadingClientPages
                ? 'Loading pages...'
                : clientPagesError
                  ? 'Unable to load pages'
                  : pageOptions.length === 0
                    ? 'No pages assigned'
                    : 'Select pages'
            : `${selectedPages.length} page${selectedPages.length > 1 ? 's' : ''} selected`;

    const selectedPageChips = selectedPages
        .map((value) => pageOptions.find((opt) => opt.value === value))
        .filter(
            (page): page is RequestPageOption =>
                page !== undefined && page.label.trim() !== '',
        );

    return {
        isPagesOpen,
        selectedPages,
        placeholderText,
        selectedPageChips,
        pageOptions,
        isLoadingOptions: isLoadingClientPages,
        optionsError:
            clientPagesError instanceof Error
                ? clientPagesError.message
                : undefined,
        onToggleDropdown: () => setIsPagesOpen((prev) => !prev),
        onCloseDropdown: () => setIsPagesOpen(false),
        onTogglePage: (page: string | number) => togglePage(Number(page)),
    };
};
