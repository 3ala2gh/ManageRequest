import { ClientFormData } from '../../schema/user/CreateClient.schema';
import DataInput from '../DataInput';
import InputError from '../InputError';
import { UseFormSetValue } from 'react-hook-form';
import { useEffect, useRef } from 'react';

type Page = {
    id: number;
    name: string;
};

type Props = {
    setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
    selectedPages: string[]; // now stores names
    setSelectedPages: React.Dispatch<React.SetStateAction<string[]>>;
    data: Page[];
    setValue: UseFormSetValue<ClientFormData>;
    errors: {
        pages?: {
            message?: string;
        };
    };
    isOpen: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    register: any;
};

export default function CreateClientPages({
    setIsOpen,
    selectedPages,
    setSelectedPages,
    data,
    setValue,
    errors,
    register,
    isOpen,
}: Props) {
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                isOpen &&
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, setIsOpen]);

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Pages</h2>

            <div className="relative" ref={dropdownRef}>
                {/* Trigger */}
                <div
                    onClick={() => setIsOpen((prev) => !prev)}
                    className="w-full min-h-10.5 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer flex flex-wrap gap-2 items-center"
                >
                    {selectedPages.length === 0 ? (
                        <span className="text-gray-400 text-sm">
                            Select pages...
                        </span>
                    ) : (
                        selectedPages.map((name) => (
                            <span
                                key={name}
                                className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full"
                            >
                                {name}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const updated = selectedPages.filter(
                                            (v) => v !== name,
                                        );
                                        setSelectedPages(updated);
                                        setValue('pages', updated);
                                    }}
                                    className="hover:text-blue-900 ml-0.5"
                                >
                                    ×
                                </button>
                            </span>
                        ))
                    )}
                </div>

                {/* Dropdown */}
                {isOpen && (
                    <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow max-h-60 overflow-y-auto">
                        {data.map((page) => {
                            const isChecked = selectedPages.includes(page.name);

                            return (
                                <label
                                    key={page.id}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={() => {
                                            let updated: string[];

                                            if (isChecked) {
                                                updated = selectedPages.filter(
                                                    (v) => v !== page.name,
                                                );
                                            } else {
                                                updated = [
                                                    ...selectedPages,
                                                    page.name,
                                                ];
                                            }

                                            setSelectedPages(updated);
                                            setValue('pages', updated);
                                        }}
                                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />

                                    <span className="text-sm text-gray-700">
                                        {page.name}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                )}
                <div className="mt-3">
                    <DataInput
                        {...register('morePages')}
                        required={false}
                        type="text"
                        title="More Pages"
                        placeholder="Enter page name"
                        errorMessage=""
                    />
                </div>
                <p className="text-xs text-gray-500 ml-2 mt-1">
                    Pages are separated by commas (,)
                </p>
            </div>

            {errors?.pages?.message && (
                <InputError text={errors.pages.message} />
            )}
        </div>
    );
}
