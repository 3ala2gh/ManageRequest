import { ArrowDownUp, Search } from 'lucide-react';
import { FiChevronDown } from 'react-icons/fi';
import { useState } from 'react';
import ActiveFilterChips from '../SharedComponents/ActiveFilterChips';
import { Icons } from '../../Svg/Icons';
import { useActiveFiltersFromFields } from '../../Hooks/useActiveFilters';

type Props = {
    search: string;
    color: string;
    icon: string;
    sortDirection: 'asc' | 'desc';
    colorOptions: string[];
    iconOptions: string[];
    onSearchChange: (value: string) => void;
    onColorChange: (value: string) => void;
    onIconChange: (value: string) => void;
    onSortDirectionChange: (direction: 'asc' | 'desc') => void;
    onClear: () => void;
};

export default function TeamsManagementFilter({
    search,
    color,
    icon,
    sortDirection,
    colorOptions,
    iconOptions,
    onSearchChange,
    onColorChange,
    onIconChange,
    onSortDirectionChange,
    onClear,
}: Props) {
    const [isColorOpen, setIsColorOpen] = useState(false);
    const [isIconOpen, setIsIconOpen] = useState(false);
    const { hasActiveFilters, activeFilterChips } = useActiveFiltersFromFields([
        {
            key: 'search',
            value: search,
            trim: true,
            onClear: () => onSearchChange(''),
        },
        {
            key: 'color',
            value: color,
            label: color ? 'Color' : undefined,
            leadingVisual: color ? (
                <span
                    className="h-3 w-3 rounded-full border border-blue-200"
                    style={{ backgroundColor: color }}
                />
            ) : undefined,
            onClear: () => onColorChange(''),
        },
        {
            key: 'icon',
            value: icon,
            label: icon ? 'Icon' : undefined,
            leadingVisual: icon ? <Icons.TeamPathIcon path={icon} /> : undefined,
            onClear: () => onIconChange(''),
        },
    ]);

    return (
        <div className="mb-4 flex w-full flex-col gap-3">
            <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative min-w-0 flex-1">
                    <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        maxLength={40}
                        placeholder="Search by team name or members count"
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

                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:w-auto lg:flex-1">
                    <div className="relative w-full lg:flex-1">
                        <button
                            type="button"
                            onClick={() => {
                                setIsColorOpen((prev) => !prev);
                                setIsIconOpen(false);
                            }}
                            className={`flex h-12 w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-700 shadow-sm transition-all hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100 ${
                                color ? 'pr-16' : 'pr-3'
                            }`}
                        >
                            <span className="flex min-w-0 items-center gap-2">
                                <span
                                    className={`h-3 w-3 rounded-full border border-gray-200 ${color ? '' : 'bg-gray-200'}`}
                                    style={
                                        color
                                            ? { backgroundColor: color }
                                            : undefined
                                    }
                                />
                                <span className="truncate">
                                    {color ? 'Selected Color' : 'All Colors'}
                                </span>
                            </span>
                            <FiChevronDown className="text-gray-400" />
                        </button>
                        {color && (
                            <button
                                type="button"
                                onClick={() => onColorChange('')}
                                className="absolute right-10 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                                aria-label="Clear color filter"
                            >
                                x
                            </button>
                        )}
                        {isColorOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setIsColorOpen(false)}
                                />
                                <div className="absolute left-0 right-0 z-20 mt-1 max-h-60 overflow-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onColorChange('');
                                            setIsColorOpen(false);
                                        }}
                                        className="mb-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                        <span className="h-3 w-3 rounded-full border border-gray-200 bg-gray-200" />
                                        All Colors
                                    </button>
                                    {colorOptions.map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => {
                                                onColorChange(option);
                                                setIsColorOpen(false);
                                            }}
                                            className="mb-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                        >
                                            <span
                                                className="h-3 w-3 rounded-full border border-gray-200"
                                                style={{
                                                    backgroundColor: option,
                                                }}
                                            />
                                            Color
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="relative w-full lg:flex-1">
                        <button
                            type="button"
                            onClick={() => {
                                setIsIconOpen((prev) => !prev);
                                setIsColorOpen(false);
                            }}
                            className={`flex h-12 w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-700 shadow-sm transition-all hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100 ${
                                icon ? 'pr-16' : 'pr-3'
                            }`}
                        >
                            <span className="flex min-w-0 items-center gap-2">
                                {icon ? (
                                    <Icons.TeamPathIcon path={icon} />
                                ) : (
                                    <span className="h-4 w-4 rounded border border-gray-200 bg-gray-100" />
                                )}
                                <span className="truncate">
                                    {icon ? 'Selected Icon' : 'All Icons'}
                                </span>
                            </span>
                            <FiChevronDown className="text-gray-400" />
                        </button>
                        {icon && (
                            <button
                                type="button"
                                onClick={() => onIconChange('')}
                                className="absolute right-10 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                                aria-label="Clear icon filter"
                            >
                                x
                            </button>
                        )}
                        {isIconOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setIsIconOpen(false)}
                                />
                                <div className="absolute left-0 right-0 z-20 mt-1 max-h-60 overflow-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onIconChange('');
                                            setIsIconOpen(false);
                                        }}
                                        className="mb-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                        <span className="h-4 w-4 rounded border border-gray-200 bg-gray-100" />
                                        All Icons
                                    </button>
                                    {iconOptions.map((option, index) => (
                                        <button
                                            key={`${option}-${index}`}
                                            type="button"
                                            onClick={() => {
                                                onIconChange(option);
                                                setIsIconOpen(false);
                                            }}
                                            className="mb-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                        >
                                            <Icons.TeamPathIcon path={option} />
                                            Icon {index + 1}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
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

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="shrink-0 text-sm font-medium text-blue-500 transition-colors hover:text-gray-700 lg:ml-auto"
                    >
                        Clear filters
                    </button>
                )}
            </div>

            <ActiveFilterChips chips={activeFilterChips} />
        </div>
    );
}
