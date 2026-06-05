import { useEffect, useState } from 'react';
import { resend } from '../../../api/email/email.api';

export default function ResendEmailModal({
    email,
    password,
    onClose,
}: {
    email: string;
    password: string;
    onClose: () => void;
}) {
    // Close on ESC
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    //   success message state

    const [successMessage, setSuccessMessage] = useState<string>();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <h2 className="text-xl font-semibold mb-4">Resend Email</h2>
                {successMessage && (
                    <p className="text-green-500 text-sm mb-4">
                        {successMessage}
                    </p>
                )}

                <div className="space-y-2 text-sm text-gray-700">
                    <p>
                        <span className="font-medium">Email:</span> {email}
                    </p>
                    <p>
                        <span className="font-medium">Password:</span>{' '}
                        {password}
                    </p>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={() => {
                            resend(email).then(() => {
                                setSuccessMessage('Email resent successfully!');
                            });
                        }}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                    >
                        Resend
                    </button>
                </div>
            </div>
        </div>
    );
}
