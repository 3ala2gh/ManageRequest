import { useMemo } from 'react';
import { buildActiveFilterChips } from '../utils/buildActiveFilterChips';
import {
    ActiveFilterField,
    ActiveFilterItem,
} from '../Types/Filters/ActiveFilterFieldType';

export function useActiveFilters(items: ActiveFilterItem[]) {
    const activeFilterChips = useMemo(
        () => buildActiveFilterChips(items),
        [items],
    );

    const hasActiveFilters = activeFilterChips.length > 0;

    return { activeFilterChips, hasActiveFilters };
}

export function useActiveFiltersFromFields(fields: ActiveFilterField[]) {
    const items = useMemo<ActiveFilterItem[]>(
        () =>
            fields.map((field) => {
                const normalizedValue = field.trim
                    ? field.value.trim()
                    : field.value;

                return {
                    isActive: !!normalizedValue,
                    key: field.key,
                    label: field.label ?? normalizedValue,
                    onClear: field.onClear,
                    leadingVisual: field.leadingVisual,
                };
            }),
        [fields],
    );

    return useActiveFilters(items);
}
