import { useEffect, useMemo, useState } from 'react';
import { usePages } from '../../Hooks/usePages';
import { useTeams } from '../../Hooks/useTeams';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    UpdateClientSchema,
    UpdateClientFormData,
} from '../../schema/user/updateClientSchema';
import { useEditClient } from '../../Hooks/EditClientHook/UseEditClient';
import { EditClientDialogProps } from '../../Types/clientManagmentTypes/EditClientDialogProps';
import { FiCheck, FiChevronDown } from 'react-icons/fi';
import { Icons } from '../../Svg/Icons';
import ErrorMessage from '../SharedComponents/ErrorMessage';
import { team } from '../../Types/clientType';
import toast from 'react-hot-toast';

export default function EditClientDialog({
    editDialogFlag,
    setEditDialogFlag,
    clinetId,
    clients,
}: EditClientDialogProps) {
    const { data: pagesData } = usePages();
    const { data: teams } = useTeams() as { data: team[] | undefined };
    const [isPagesOpen, setIsPagesOpen] = useState<boolean>(false);
    const { updateClient, isPending, apiError, setApiError } = useEditClient();

    useEffect(() => {
        if (!editDialogFlag) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setEditDialogFlag(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [editDialogFlag, setEditDialogFlag]);

    // single clinet
    const client = useMemo(() => {
        return clients.find((e) => e.id === clinetId);
    }, [clinetId, clients]);



    // pages that client chose before
    const allPossibleOptions = useMemo(() => {
        return Array.from(
            new Set([
                  /* eslint-disable @typescript-eslint/no-explicit-any*/
                ...(pagesData?.map((p: any) => p.name) || []),
                ...(client?.client?.pages?.map((p: any) => p.pageName) || []),
            ]),
        );
    }, [pagesData, client]);

    //hook form for validation
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        watch,
        setValue,
    } = useForm({
        resolver: zodResolver(UpdateClientSchema),
        defaultValues: {
            email: client?.email || '',
            name: client?.name || '',
            pages: client?.client?.pages
                  /* eslint-disable @typescript-eslint/no-explicit-any*/
                ? client.client.pages.map((p: any) => p.pageName)
                : [],
            phoneNumber: client?.phoneNumber || '',
            projectName: client?.client?.projectName || '',
            teamId: client?.client?.team?.id,
            morePages: '',
        },
    });

  

    //to can use page and teamId from form
    const selectedPages = (watch('pages') as string[]) || [];
    const selectedTeamId = watch('teamId');

    // to select and unselect pages
    const onTogglePage = async (pageName: string) => {
        const newPages = [...selectedPages];
        const index = newPages.indexOf(pageName);
        if (index > -1) {
            newPages.splice(index, 1);
        } else {
            newPages.push(pageName);
        }
        setValue('pages', newPages, {
            shouldValidate: true,
            shouldDirty: true,
        });
        if (apiError) setApiError('');
    };

    // submit form to send to api
    const onSubmit = (data: UpdateClientFormData) => {
        const payload = { ...data, pages: selectedPages };
        if (clinetId) {
            updateClient(
                { formData: payload, clientId: clinetId },
                {
                    onSuccess: () => {
                        toast.success("update client sucessfully")
                        setEditDialogFlag(false);
                        reset();
                    },
                },
            );
        }
    };

    const clearApiError = () => {
        if (apiError) setApiError('');
    };

    if (!editDialogFlag || !client) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
            onMouseDown={() => setEditDialogFlag(false)}
        >
            <div
                className="w-full max-w-5xl bg-white rounded-xl shadow-2xl flex flex-col max-h-[95vh] overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200"
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className="px-8 py-5 flex justify-between items-center bg-white border-b border-slate-100">
                    <h1 className="text-xl font-bold text-[#0F172A]">
                        Update Client Info
                    </h1>
                    <button
                        onClick={() => setEditDialogFlag(false)}
                        className="cursor-pointer p-1 text-slate-400 hover:text-slate-600 transition-all"
                    >
                        <Icons.X />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar bg-white"
                >
                    {/* email and name projectName and phoneNumber */}
                    <div className="p-6 border border-slate-100 rounded-xl bg-white shadow-sm">
                        <h2 className="text-left font-bold text-[#0F172A] mb-6">
                            Client Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                            <div className="space-y-1.5 flex flex-col justify-center ">
                                <label className="text-sm text-left  font-semibold text-slate-700">
                                    Client Name
                                </label>
                                <input
                                    {...register('name', {
                                        onChange: clearApiError,
                                    })}
                                    placeholder="Enter client name"
                                    className={`w-full px-4 py-2.5 rounded-lg border ${errors.name ? 'border-red-400' : 'border-slate-200'} focus:border-blue-500 outline-none text-sm`}
                                />
                                {errors.name && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5 flex flex-col justify-center">
                                <label className="text-sm text-left font-semibold text-slate-700">
                                    Email
                                </label>
                                <input
                                    {...register('email', {
                                        onChange: clearApiError,
                                    })}
                                    placeholder="client@example.com"
                                    className={`w-full px-4 py-2.5 rounded-lg border ${errors.email ? 'border-red-400' : 'border-slate-200'} focus:border-blue-500 outline-none text-sm`}
                                />
                                {errors.email && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5 flex flex-col justify-center">
                                <label className="text-sm text-left font-semibold text-slate-700">
                                    Project
                                </label>
                                <input
                                    {...register('projectName', {
                                        onChange: clearApiError,
                                    })}
                                    placeholder="Enter project name"
                                    className={`w-full px-4 py-2.5 rounded-lg border ${errors.projectName ? 'border-red-400' : 'border-slate-200'} focus:border-blue-500 outline-none text-sm`}
                                />
                                {errors.projectName && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {errors.projectName.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5 flex flex-col justify-center">
                                <label className="text-sm text-left font-semibold text-slate-700">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    {...register('phoneNumber', {
                                        onChange: (e) => {   

                                            clearApiError();
                                            let value = e.target.value.replace( /[^\d+]/g, '',);
                                            if (value.includes('+')) {  
                                                value ='+' + value.replace(/\+/g, '');
                                            }

                                            e.target.value = value;
                                        },
                                    })}
                                    maxLength={13}
                                    placeholder="+1-555-0000"
                                    className={`w-full px-4 py-2.5 rounded-lg border ${errors.phoneNumber ? 'border-red-400' : 'border-slate-200'} focus:border-blue-500 outline-none text-sm`}
                                />
                                {errors.phoneNumber && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {errors.phoneNumber.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* dropDown pages */}
                    <div className="p-6 border flex flex-col justify-center border-slate-100 rounded-xl bg-white shadow-sm space-y-6">
                        <h2 className="text-base text-left font-bold text-[#0F172A]">
                            Pages Management
                        </h2>
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setIsPagesOpen(!isPagesOpen)}
                                className={`w-full flex justify-between items-center border rounded-lg px-4 py-3 text-left bg-white text-sm ${errors.pages ? 'border-red-400' : 'border-slate-200 hover:border-slate-300'}`}
                            >
                                <span
                                    className={
                                        selectedPages.length > 0
                                            ? 'text-slate-900 font-medium'
                                            : 'text-slate-400'
                                    }
                                >
                                    {selectedPages.length > 0
                                        ? `${selectedPages.length} pages selected`
                                        : 'Choose pages...'}
                                </span>
                                <FiChevronDown
                                    className={`text-slate-400 transition-transform ${isPagesOpen ? 'rotate-180' : ''}`}
                                    size={20}
                                />
                            </button>

                            {isPagesOpen && (
                                <>
                                    <div
                                        className="fixed inset-0 z-10"
                                        onClick={() => setIsPagesOpen(false)}
                                    ></div>
                                    <div className="absolute left-0 right-0 z-20 mt-1.5 bg-white border border-slate-200 rounded-lg shadow-2xl max-h-60 overflow-y-auto p-2 custom-scrollbar">
                                        {allPossibleOptions?.map(
                                            (
                                                pageName: string,
                                                index: number,
                                            ) => (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    onClick={() =>
                                                        onTogglePage(pageName)
                                                    }
                                                    className={`w-full flex items-center px-3 py-2.5 rounded-md text-sm mb-1 ${selectedPages.includes(pageName) ? 'bg-blue-50 text-blue-700 font-semibold' : 'hover:bg-slate-50 text-slate-600'}`}
                                                >
                                                    <div
                                                        className={`mr-3 w-4.5 h-4.5 border rounded flex items-center justify-center transition-all ${selectedPages.includes(pageName) ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'}`}
                                                    >
                                                        {selectedPages.includes(pageName,) && ( <FiCheck className="text-white" size={14}/> )}
                                                    </div>
                                                    {pageName}
                                                </button>
                                            ),
                                        )}
                                    </div>
                                </>
                            )}
                            {errors.pages && (
                                <p className="text-xs text-red-500 mt-1">
                                    {errors.pages.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5 flex flex-col justify-center">
                            <label className="text-sm text-left font-semibold text-slate-700">
                                Add More Pages (Separate with Comma)
                            </label>
                            <input
                                {...register('morePages')}
                                placeholder="Home,Dashboard,About"
                                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-blue-500 outline-none text-sm"
                            />
                        </div>
                        {errors.morePages && (
                            <p className="text-xs text-red-500 mt-1">
                                {errors.morePages.message}
                            </p>
                        )}
                    </div>
                    {/* teams */}
                    <div className="p-6 border flex flex-col justify-center border-slate-100 rounded-xl bg-white shadow-sm">
                        <h2 className=" text-left font-bold text-[#0F172A] mb-5">
                            Teams
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {teams?.map((team: team) => (
                                <label
                                    key={team.id}
                                    className="relative cursor-pointer group"
                                >
                                    <input
                                        {...register('teamId', {
                                            onChange: clearApiError,
                                        })}
                                        type="radio"
                                        value={team.id}
                                        className="peer hidden"
                                    />
                                    <div
                                        className={`flex items-start gap-3 p-4 rounded-xl border transition-all h-full ${Number(selectedTeamId) === team.id ? `border-blue-500 bg-blue-50/30 ring-1 ring-blue-500` : `border-slate-100 bg-[#F8FAFC] hover:border-slate-300`}`}
                                    >
                                        <div
                                            className={`mt-1 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${Number(selectedTeamId) === team.id ? 'bg-blue-600 border-blue-600' : 'bg-slate-200 border-slate-300'}`}
                                        >
                                            {Number(selectedTeamId) ===
                                                team.id && (
                                                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                            )}
                                        </div>
                                        <span
                                            className={`text-sm font-bold ${Number(selectedTeamId) === team.id ? 'text-blue-700' : 'text-slate-900'}`}
                                        >
                                            Pod : {team.name}
                                        </span>
                                    </div>
                                </label>
                            ))}
                        </div>
                        {errors.teamId && (
                            <p className="text-xs text-red-500 mt-3">
                                {errors.teamId.message}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={() => setEditDialogFlag(false)}
                            className="cursor-pointer px-6 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors border"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className=" cursor-pointer px-8 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-600 rounded-lg transition-colors shadow-md disabled:opacity-50"
                        >
                            {isPending ? 'Updating...' : 'Update Client'}
                        </button>
                    </div>
                </form>
                {apiError?<ErrorMessage error={apiError} Textcolor='text-red-500' borderColor='text-red-300'/>:""}
            </div>
        </div>
    );
}
