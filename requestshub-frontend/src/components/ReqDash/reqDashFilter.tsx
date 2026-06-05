import { ArrowDownUp, Search } from 'lucide-react';
import { FiChevronDown } from 'react-icons/fi';
import ActiveFilterChips from '../SharedComponents/ActiveFilterChips';
import {
    REQUEST_PRIORITY_OPTIONS,
    REQUEST_TYPE_OPTIONS,
} from '../../constants/Request/requestConstant';
import { useActiveFiltersFromFields } from '../../Hooks/useActiveFilters';

type Props = {
    priority: string;
    search: string;
    sortDirection: 'asc' | 'desc';
    type: string;
    onPriorityChange: (priority: string) => void;
    onSearchChange: (search: string) => void;
    onSortDirectionChange: (direction: 'asc' | 'desc') => void;
    onTypeChange: (type: string) => void;
};

export default function ReqDashFilter({
    priority,
    search,
    sortDirection,
    type,
    onPriorityChange,
    onSearchChange,
    onSortDirectionChange,
    onTypeChange,
}: Props) {
    const { hasActiveFilters, activeFilterChips } = useActiveFiltersFromFields([
        {
            key: 'search',
            value: search,
            trim: true,
            onClear: () => onSearchChange(''),
        },
        {
            key: 'type',
            value: type,
            label:
                REQUEST_TYPE_OPTIONS.find((option) => option.value === type)
                    ?.label ?? type,
            onClear: () => onTypeChange(''),
        },
        {
            key: 'priority',
            value: priority,
            label:
                REQUEST_PRIORITY_OPTIONS.find(
                    (option) => option.value === priority,
                )?.label ?? priority,
            onClear: () => onPriorityChange(''),
        },
    ]);

    return (
        <div className="flex w-full flex-col gap-3">
            <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
                {/* Search */}
                <div className="relative min-w-0 flex-1">
                    <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        maxLength={40}
                        placeholder="Search id, title, project, Description"
                        className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-12 pr-12 text-sm text-gray-700 shadow-sm transition-all placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    {search.trim() && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className="absolute right-4 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                            aria-label="Clear search filter"
                        >
                            x
                        </button>
                    )}
                </div>

                {/* Selects + sort — fill remaining width */}
                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:w-auto lg:flex-1">
                    <div className="relative w-full">
                        <select
                            value={type}
                            onChange={(event) =>
                                onTypeChange(event.target.value)
                            }
                            className="h-12 w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 pr-16 text-sm text-gray-700 shadow-sm transition-all hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">All Types</option>
                            {REQUEST_TYPE_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        {type && (
                            <button
                                type="button"
                                onClick={() => onTypeChange('')}
                                className="absolute right-10 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                                aria-label="Clear type filter"
                            >
                                x
                            </button>
                        )}
                        <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    </div>

                    <div className="relative w-full">
                        <select
                            value={priority}
                            onChange={(event) =>
                                onPriorityChange(event.target.value)
                            }
                            className="h-12 w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 pr-16 text-sm text-gray-700 shadow-sm transition-all hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">All Priorities</option>
                            {REQUEST_PRIORITY_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        {priority && (
                            <button
                                type="button"
                                onClick={() => onPriorityChange('')}
                                className="absolute right-10 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                                aria-label="Clear priority filter"
                            >
                                x
                            </button>
                        )}
                        <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    </div>

                    <div className="w-full lg:w-32 lg:shrink-0">
                        <button
                            type="button"
                            onClick={() =>
                                onSortDirectionChange(
                                    sortDirection === 'asc' ? 'desc' : 'asc',
                                )
                            }
                            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition-all hover:border-blue-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            aria-label={`Sort by ID ${sortDirection === 'asc' ? 'descending' : 'ascending'}`}
                        >
                            <ArrowDownUp className="h-4 w-4 text-gray-500" />
                            {sortDirection === 'asc' ? 'Asc' : 'Desc'}
                        </button>
                    </div>
                </div>

                {/* Clear all — pinned right */}
                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={() => {
                            onSearchChange('');
                            onTypeChange('');
                            onPriorityChange('');
                            onSortDirectionChange('asc');
                        }}
                        className="shrink-0 text-sm font-medium text-blue-500 transition-colors hover:text-gray-700 lg:ml-auto"
                    >
                        Clear all
                    </button>
                )}
            </div>

            {/* Filter chips */}
            <ActiveFilterChips chips={activeFilterChips} />
        </div>
    );
}
