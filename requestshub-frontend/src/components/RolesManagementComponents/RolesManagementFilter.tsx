import { ArrowDownUp, Search } from 'lucide-react';
import { FiChevronDown } from 'react-icons/fi';
import { RoleOption } from '../../Types/RoleType';
import ActiveFilterChips from '../SharedComponents/ActiveFilterChips';
import { useActiveFiltersFromFields } from '../../Hooks/useActiveFilters';

type Props = {
    search: string;
    roleName: string;
    sortDirection: 'asc' | 'desc';
    roleOptions: RoleOption[];

    onSearchChange: (value: string) => void;
    onRoleNameChange: (value: string) => void;
    onSortDirectionChange: (direction: 'asc' | 'desc') => void;
    onClear: () => void;
};

export default function RolesManagementFilter({
    search,
    roleName,
    sortDirection,
    roleOptions,

    onSearchChange,
    onRoleNameChange,
    onSortDirectionChange,
    onClear,
}: Props) {
    const { hasActiveFilters, activeFilterChips } = useActiveFiltersFromFields([
        {
            key: 'search',
            value: search,
            trim: true,
            onClear: () => onSearchChange(''),
        },
        {
            key: 'role',
            value: roleName,
            label: roleName ? `${roleName}` : undefined,
            onClear: () => onRoleNameChange(''),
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
                        onChange={(event) => onSearchChange(event.target.value)}
                        maxLength={40}
                        placeholder="Search by role name or role id"
                        className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-12 pr-12 text-sm text-gray-700 shadow-sm transition-all placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    {search.trim() && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className="absolute right-4 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                            aria-label="Clear role search"
                        >
                            x
                        </button>
                    )}
                </div>

                <div className="relative w-full lg:w-72">
                    <select
                        value={roleName}
                        onChange={(event) =>
                            onRoleNameChange(event.target.value)
                        }
                        className="h-12 w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 pr-16 text-sm text-gray-700 shadow-sm transition-all hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="">All Roles</option>
                        {roleOptions.map((role) => (
                            <option key={role.id} value={role.roleName}>
                                {role.roleName}
                            </option>
                        ))}
                    </select>
                    {roleName && (
                        <button
                            type="button"
                            onClick={() => onRoleNameChange('')}
                            className="absolute right-10 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                            aria-label="Clear role filter"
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
