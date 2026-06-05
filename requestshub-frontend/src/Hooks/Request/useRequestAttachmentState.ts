import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import type { UseFormSetValue, UseFormWatch } from 'react-hook-form';
import type { RequestFormInput } from '../../schema/Request/request.schema';

export const useRequestAttachmentState = (
    watch: UseFormWatch<RequestFormInput>,
    setValue: UseFormSetValue<RequestFormInput>,
) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const attachment = watch('attachment');

    const setAttachment = (file?: File) => {
        setValue('attachment', file, {
            shouldDirty: true,
            shouldValidate: true,
        });
    };

    const clearFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        setAttachment(file);
    };

    const handleRemoveFile = () => {
        setAttachment(undefined);
        clearFileInput();
    };

    const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(true);
    };

    const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragOver(false);

        const file = event.dataTransfer.files?.[0];
        if (file) {
            setAttachment(file);
        }
    };

    const attachmentName = attachment instanceof File ? attachment.name : '';

    return {
        fileInputRef,
        isDragOver,
        attachmentName,
        clearFileInput,
        onFileChange: handleFileChange,
        onRemoveFile: handleRemoveFile,
        onDragEnter: handleDragEnter,
        onDragOver: handleDragOver,
        onDragLeave: handleDragLeave,
        onDrop: handleDrop,
    };
};
