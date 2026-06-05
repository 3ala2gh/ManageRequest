import React, { useEffect } from 'react';
import { Icons } from '../../Svg/Icons';

type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title?: string;
    subtitle?: string;
    size?: ModalSize;
    showClose?: boolean;
    closeOnBackdrop?: boolean;
    closeOnEsc?: boolean;
    className?: string;
    overlayClassName?: string;
};

const sizeClasses: Record<ModalSize, string> = {
    sm: 'max-w-[480px]',
    md: 'max-w-[640px]',
    lg: 'max-w-[750px]',
    xl: 'max-w-[1000px]',
};

const Modal = ({
    isOpen,
    onClose,
    children,
    title,
    subtitle,
    size = 'lg',
    showClose = true,
    closeOnBackdrop = true,
    className,
    overlayClassName,
}: Props) => {
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const maxWidthClass = sizeClasses[size] ?? sizeClasses.lg;

    return (
        <div
            className={`fixed inset-0 bg-black/50 flex justify-center items-center z-50 px-4 ${overlayClassName ?? ''}`}
            onMouseDown={closeOnBackdrop ? onClose : undefined}
        >
            <div
                className={`bg-white rounded-2xl w-full ${maxWidthClass} max-h-[90vh] overflow-hidden shadow-xl flex flex-col ${className ?? ''}`}
                onMouseDown={(event) => event.stopPropagation()}
            >
                {(title || subtitle || showClose) && (
                    <div className="flex justify-between items-start px-6 pt-6 pb-4 border-b text-left">
                        <div>
                            {title && (
                                <h2 className="text-2xl font-semibold text-gray-900">
                                    {title}
                                </h2>
                            )}
                            {subtitle && (
                                <p className="text-sm text-gray-800 mt-1">
                                    {subtitle}
                                </p>
                            )}
                        </div>

                        {showClose && (
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                aria-label="Close"
                            >
                                <Icons.X />
                            </button>
                        )}
                    </div>
                )}

                <div className="overflow-y-auto px-6 py-6 flex-1">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;
