import { ReactNode } from 'react';
import { FaChevronDown } from 'react-icons/fa';

type BaseRequestsTableProps = {
    headers: string[];
    hasRows: boolean;
    pageSize?: number;
    pageSizeOptions?: number[];
    onPageSizeChange?: (value: number) => void;
    showPageSize?: boolean;
    emptyText?: string;
    children: ReactNode;
};

export default function BaseRequestsTable({
    headers,
    hasRows,
    pageSize,
    pageSizeOptions,
    onPageSizeChange,
    showPageSize = true,
    emptyText = 'No requests found yet',
    children,
}: BaseRequestsTableProps) {
    if (!hasRows) {
        return (
            <div className="flex min-h-[520px] items-center justify-center text-gray-400">
                {emptyText}
            </div>
        );
    }

    return (
        <div className="overflow-x-auto min-h-[520px] rounded-2xl border border-gray-100 bg-white shadow-sm">
            {showPageSize &&
                typeof pageSize === 'number' &&
                Array.isArray(pageSizeOptions) &&
                typeof onPageSizeChange === 'function' && (
                    <div className="flex justify-end items-center gap-1 p-3 border-b border-gray-100">
                        <div className="relative group">
                            <select
                                id="pageSize"
                                value={pageSize}
                                onChange={(e) =>
                                    onPageSizeChange(Number(e.target.value))
                                }
                                className="appearance-none cursor-pointer w-20 bg-white border border-gray-200 text-gray-700 py-1.5 px-3 pr-8 rounded-lg text-sm font-medium transition-all duration-200 ease-in-out hover:border-blue-400 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            >
                                {pageSizeOptions.map((size) => (
                                    <option
                                        key={size}
                                        value={size}
                                        className="bg-white text-gray-900"
                                    >
                                        {size}
                                    </option>
                                ))}
                            </select>

                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 group-hover:text-blue-500">
                                <FaChevronDown size={14} />
                            </div>
                        </div>
                    </div>
                )}

            <table className="w-full min-w-[980px] border-collapse text-center">
                <thead>
                    <tr className="whitespace-nowrap border-b border-gray-100 text-xs tracking-wider text-gray-900 uppercase md:text-sm">
                        {headers.map((header) => (
                            <th
                                key={header}
                                className="px-6 py-4 font-semibold text-center"
                            >
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-50">{children}</tbody>
            </table>
        </div>
    );
}
