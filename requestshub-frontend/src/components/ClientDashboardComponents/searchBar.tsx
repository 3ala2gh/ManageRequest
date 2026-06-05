import { useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import { Icons } from '../../Svg/Icons';

type Props = {
    onSearch: (value: string) => void;
    onTypeChange: (type: string) => void;
    onPriorityChange: (priority: string) => void;

    search: string;
};

export default function SearchBar({
    onSearch,
    onTypeChange,
    onPriorityChange,
    search,
}: Props) {
    const [requestType, setRequestType] = useState('');
    const [requestPriority, setRequestPriority] = useState('');

    const handleChange = (value: string) => {
        onSearch(value);
    };
    const handleTypeChange = (type: string) => {
        setRequestType(type);
        onTypeChange(type);
    };
    const handlePriorityChange = (priority: string) => {
        setRequestPriority(priority);
        onPriorityChange(priority);
    };

    return (
        <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
                <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                    <Icons.Search />
                </span>

                <input
                    type="text"
                    value={search}
                    onChange={(e) => handleChange(e.target.value)}
                    maxLength={30}
                    placeholder="Search requests by id, title, or page"
                    className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-700 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
            </div>

            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto">
                <div className="relative w-full lg:w-52">
                    <select
                        className="h-12 w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 pr-10 text-sm text-gray-700 shadow-sm transition-all hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        value={requestType}
                        onChange={(e) => handleTypeChange(e.target.value)}
                    >
                        <option value="">All Types</option>
                        <option value="BUG">Bug</option>
                        <option value="IMPROVEMENT">Improvement</option>
                    </select>

                    <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>

                <div className="relative w-full lg:w-52">
                    <select
                        className="h-12 w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 pr-10 text-sm text-gray-700 shadow-sm transition-all hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        value={requestPriority}
                        onChange={(e) => handlePriorityChange(e.target.value)}
                    >
                        <option value="">Priority</option>
                        <option value="CRITICAL">Critical</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOW">Low</option>
                    </select>

                    <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
            </div>
        </div>
    );
}
