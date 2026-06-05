import { useEffect, useState } from 'react';
import { UseCreatePod, UseUpdatePod } from '../../Hooks/createPod/UseCreatePod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ErrorMessage from '../SharedComponents/ErrorMessage';
import toast from 'react-hot-toast';
import { Icons } from '../../Svg/Icons';
import { useQueryClient } from '@tanstack/react-query';

type EditableTeam = {
    id: number;
    name: string;
    color: string;
    icon: string;
};

const COLORS = [
    '#EF4444',
    '#F97316',
    '#F59E0B',
    '#10B981',
    '#06B6D4',
    '#3B82F6',
    '#6366F1',
    '#8B5CF6',
    '#D946EF',
    '#EC4899',
    '#000000',
    '#64748B',
    '#78350F',
    '#166534',
    '#1E40AF',
];

const ICONS = [
    {
        path: 'M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 21a10.003 10.003 0 008.139-4.15l.054.09m-22.843-2.55A9.996 9.996 0 000 12c0 5.523 4.477 10 10 10s10-4.477 10-10a9.996 9.996 0 00-1.857-5.811m-12.143-3.333A11.95 11.95 0 0112 1.944a11.95 11.95 0 016.03 2.912',
    },
    {
        path: 'M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z',
    },
    { path: 'M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z' },
    {
        path: 'M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5',
    },
];

const createTeamSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'This field is required')
        .min(3, 'Minimum 3 characters'),
});

type CreateTeamFormData = z.infer<typeof createTeamSchema>;

export default function CreatePodDialog({
    isOpen,
    setIsOpen,
    mode = 'create',
    teamToEdit,
}: {
    isOpen: boolean;
    setIsOpen: (value: boolean) => void;
    mode?: 'create' | 'edit';
    teamToEdit?: EditableTeam | null;
}) {
    const [selectedColor, setSelectedColor] = useState(COLORS[0]);
    const [selectedIcon, setSelectedIcon] = useState(ICONS[0].path);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, setIsOpen]);

    const { createPod, isPending, apiError, setApiError } = UseCreatePod();
    const {
        updatePod,
        isPending: isUpdating,
        apiError: updateApiError,
        setApiError: setUpdateApiError,
    } = UseUpdatePod();
    const queryClient = useQueryClient();

    const pending = mode === 'edit' ? isUpdating : isPending;
    const errorMessage = mode === 'edit' ? updateApiError : apiError;
    const {
        register,
        handleSubmit,
        reset,
        setError,
        clearErrors,
        formState: { errors },
    } = useForm<CreateTeamFormData>({
        resolver: zodResolver(createTeamSchema),
        defaultValues: {
            name: '',
        },
    });

    useEffect(() => {
        if (mode === 'edit' && teamToEdit) {
            reset({ name: teamToEdit.name });
            setSelectedColor(teamToEdit.color);
            setSelectedIcon(teamToEdit.icon);
            return;
        }

        reset({ name: '' });
        setSelectedColor(COLORS[0]);
        setSelectedIcon(ICONS[0].path);
    }, [mode, teamToEdit, isOpen, reset]);

    function clearApiError() {
        setApiError('');
        setUpdateApiError('');
    }

    function handleTeamSubmit(data: CreateTeamFormData) {
        const formData = {
            name: data.name.trim(),
            color: selectedColor,
            icon: selectedIcon,
        };

        if (mode === 'edit' && teamToEdit) {
            updatePod(
                {
                    ...formData,
                    id: teamToEdit.id,
                },
                {
                    onSuccess: () => {
                        queryClient.invalidateQueries({
                            queryKey: ['user-teams'],
                        });
                        queryClient.invalidateQueries({
                            queryKey: ['teams-management'],
                        });
                        toast.success('Team updated successfully');
                        setIsOpen(false);
                    },
                    onError: (error) => {
                        const message =
                            error instanceof Error ? error.message : '';
                        const lowerMessage = message.toLowerCase();
                        if (
                            lowerMessage.includes('exist') ||
                            lowerMessage.includes('already') ||
                            lowerMessage.includes('duplicate')
                        ) {
                            setError('name', {
                                type: 'server',
                                message:
                                    'There is a team with this name already',
                            });
                        }
                    },
                },
            );
            return;
        }

        createPod(formData, {
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: ['user-teams'],
                });
                queryClient.invalidateQueries({
                    queryKey: ['teams-management'],
                });
                toast.success('created pod  successfully');
                setIsOpen(false);
            },
            onError: (error) => {
                const message = error instanceof Error ? error.message : '';
                const lowerMessage = message.toLowerCase();
                if (
                    lowerMessage.includes('exist') ||
                    lowerMessage.includes('already') ||
                    lowerMessage.includes('duplicate')
                ) {
                    setError('name', {
                        type: 'server',
                        message: 'There is a team with this name already',
                    });
                }
            },
        });
    }
    return (
        <div className="p-10">
            {/* Modal Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                    onMouseDown={() => setIsOpen(false)}
                >
                    {/* Modal Content */}
                    <div
                        className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl  font-bold text-gray-800">
                                {mode === 'edit'
                                    ? 'Edit Team'
                                    : 'Create New Team'}
                            </h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-400 hover:text-gray-600 cursor-pointer"
                            >
                                <Icons.X />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                    Team Name
                                </label>
                                <div className="flex justify-center items-center flex-wrap gap-4">
                                    <input
                                        {...register('name', {
                                            onChange: () => {
                                                clearApiError();
                                                clearErrors('name');
                                            },
                                        })}
                                        placeholder="Team Name"
                                        className="w-full bg-gray-200 p-3 rounded-3xl outline-none"
                                    />
                                </div>
                                {errors.name?.message && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>
                            {/* Color Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                    Team Theme Color
                                </label>
                                <div className="flex justify-center items-center flex-wrap gap-4">
                                    {COLORS.map((hex) => (
                                        <button
                                            key={hex}
                                            onClick={() => {
                                                setSelectedColor(hex);
                                                clearApiError();
                                            }}
                                            className={`cursor-pointer h-8 w-8 rounded-full border-2 transition-all ${selectedColor === hex ? 'border-gray-900 scale-110' : 'border-transparent'}`}
                                            style={{ backgroundColor: hex }}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Icon Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                    Choose Icon
                                </label>
                                <div className="flex justify-center items-center flex-wrap gap-4">
                                    {ICONS.map((item, index) => (
                                        <button
                                            key={index}
                                            onClick={() => {
                                                setSelectedIcon(item.path);
                                                clearApiError();
                                            }}
                                            className={`cursor-pointer p-3 rounded-lg border-2 transition-all ${selectedIcon === item.path ? 'border-gray-500 bg-blue-50 text-gray-600' : 'border-gray-100 text-gray-400 hover:bg-gray-50'}`}
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-6 h-6"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d={item.path}
                                                />
                                            </svg>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {errorMessage && !errors.name && (
                                <ErrorMessage
                                    error={errorMessage}
                                    Textcolor="text-red-500"
                                    borderColor="text-red-300"
                                />
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-8 flex gap-3">
                            <button
                                onClick={() => setIsOpen(false)}
                                className="cursor-pointer flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                disabled={pending}
                                className="cursor-pointer flex-1 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 font-medium shadow-md shadow-gray-200 disabled:bg-gray-600"
                                onClick={handleSubmit(handleTeamSubmit)}
                            >
                                {pending
                                    ? mode === 'edit'
                                        ? 'Saving...'
                                        : 'Creating...'
                                    : mode === 'edit'
                                      ? 'Save Changes'
                                      : 'Create Team'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
