import type { ChangeEvent, DragEvent, MutableRefObject } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import type { RequestFormInput } from '../../../schema/Request/request.schema';

type Props = {
    register: UseFormRegister<RequestFormInput>;
    fileInputRef: MutableRefObject<HTMLInputElement | null>;
    isDragOver: boolean;
    attachmentName: string;
    error?: string;
    submitError?: string | null;
    onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onRemoveFile: () => void;
    onDragEnter: (event: DragEvent<HTMLDivElement>) => void;
    onDragOver: (event: DragEvent<HTMLDivElement>) => void;
    onDragLeave: (event: DragEvent<HTMLDivElement>) => void;
    onDrop: (event: DragEvent<HTMLDivElement>) => void;
};

const AttachmentField = ({
    register,
    fileInputRef,
    isDragOver,
    attachmentName,
    error,
    submitError,
    onFileChange,
    onRemoveFile,
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
}: Props) => {
    const attachmentField = register('attachment');

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                Attachments
            </label>

            <div
                onDragEnter={onDragEnter}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={`flex items-center justify-between border rounded-2xl px-4 py-3 cursor-pointer transition ${
                    isDragOver
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                }`}
                onClick={() => fileInputRef.current?.click()}
            >
                <span className="text-blue-600 font-medium">Choose file</span>
                <span className="text-sm text-gray-500">or drag and drop</span>
                <input
                    type="file"
                    accept="application/pdf,image/*"
                    className="hidden"
                    ref={(node) => {
                        attachmentField.ref(node);
                        fileInputRef.current = node;
                    }}
                    name={attachmentField.name}
                    onBlur={attachmentField.onBlur}
                    onChange={onFileChange}
                />
            </div>

            {attachmentName && (
                <div className="mt-2 flex items-center justify-between text-sm text-gray-600">
                    <span className="truncate">{attachmentName}</span>
                    <button
                        type="button"
                        onClick={onRemoveFile}
                        className="text-red-500 hover:text-red-600"
                    >
                        Remove
                    </button>
                </div>
            )}

            {error && (
                <p className="text-red-500 text-sm mt-1 text-left">{error}</p>
            )}
            {submitError && (
                <p className="text-red-500 text-sm mt-1 text-left">
                    {submitError}
                </p>
            )}
        </div>
    );
};

export default AttachmentField;
