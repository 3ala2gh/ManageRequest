import { useEffect, useRef } from 'react';
import { FiChevronDown } from 'react-icons/fi';

export type RequestPageOption = {
    value: string | number;
    label: string;
};

type Props = {
    isPagesOpen: boolean;
    selectedPages: readonly (string | number)[];
    placeholderText: string;
    selectedPageChips: readonly RequestPageOption[];
    pageOptions: readonly RequestPageOption[];
    isLoadingOptions?: boolean;
    optionsError?: string;
    onToggleDropdown: () => void;
    onCloseDropdown: () => void;
    onTogglePage: (page: string | number) => void;
    error?: string;
};

const PagesField = ({
    isPagesOpen,
    selectedPages,
    placeholderText,
    selectedPageChips,
    pageOptions,
    isLoadingOptions,
    optionsError,
    onToggleDropdown,
    onCloseDropdown,
    onTogglePage,
    error,
}: Props) => {
    const isDisabled = Boolean(isLoadingOptions);
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!isPagesOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (dropdownRef.current && !dropdownRef.current.contains(target)) {
                onCloseDropdown();
            }
        };

        document.addEventListener('mousedown', handleClickOutside, true);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside, true);
    }, [isPagesOpen, onCloseDropdown]);

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                Pages <span className="text-red-500">*</span>
            </label>

            <div ref={dropdownRef} className="relative">
                <div
                    role="button"
                    tabIndex={isDisabled ? -1 : 0}
                    aria-expanded={isPagesOpen}
                    aria-disabled={isDisabled}
                    onClick={() => {
                        if (!isDisabled) {
                            onToggleDropdown();
                        }
                    }}
                    className={`w-full min-h-10.5 px-3 py-2 border rounded-xl bg-white flex items-center justify-between gap-3 focus:outline-none focus:ring-4 focus:ring-blue-100 ${
                        isDisabled
                            ? 'cursor-not-allowed bg-gray-50 border-gray-200'
                            : 'cursor-pointer hover:bg-gray-50 border-gray-300'
                    }`}
                >
                    <div className="flex flex-wrap gap-2 items-center min-h-6 flex-1">
                        {selectedPageChips.length === 0 ? (
                            <span className="text-sm text-gray-900">
                                {placeholderText}
                            </span>
                        ) : (
                            selectedPageChips.map((page) => (
                                <span
                                    key={page.value}
                                    className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full"
                                >
                                    {page.label}
                                    <button
                                        type="button"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            onTogglePage(page.value);
                                        }}
                                        className="hover:text-blue-900 ml-0.5"
                                        aria-label={`Remove ${page.label}`}
                                    >
                                        x
                                    </button>
                                </span>
                            ))
                        )}
                    </div>

                    <span className="text-gray-1000 flex items-center shrink-0">
                        <FiChevronDown size={17} />
                    </span>
                </div>

                {isPagesOpen && (
                    <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow max-h-60 overflow-y-auto">
                        {isLoadingOptions ? (
                            <p className="text-sm text-gray-500 px-3 py-2">
                                Loading pages...
                            </p>
                        ) : optionsError ? (
                            <p className="text-sm text-red-500 px-3 py-2">
                                {optionsError}
                            </p>
                        ) : pageOptions.length === 0 ? (
                            <p className="text-sm text-gray-500 px-3 py-2">
                                No pages assigned to your account.
                            </p>
                        ) : (
                            pageOptions.map((page) => (
                                <label
                                    key={page.value}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedPages.includes(
                                            page.value,
                                        )}
                                        onChange={() =>
                                            onTogglePage(page.value)
                                        }
                                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />
                                    <span className="text-sm text-gray-700">
                                        {page.label}
                                    </span>
                                </label>
                            ))
                        )}
                    </div>
                )}
            </div>

            <p className="text-red-500 text-sm mt-1 text-left">{error}</p>
        </div>
    );
};

export default PagesField;
