import { useMutation } from '@tanstack/react-query';
import { Icons } from '../../Svg/Icons';
import { TableSectionProps } from '../../Types/clientType';
import ErrorMessage from '../SharedComponents/ErrorMessage';
import Loader from '../SharedComponents/Loader';
import { EmailIcon } from '../../Svg/Resend';
import { resend } from '../../api/email/email.api';
import toast from 'react-hot-toast';

export default function TableSection({
    canEditClient,
    hasActiveFilters = false,
    setEditDialogFlag,
    clients,
    setClientId,
    isLoading,
    isError,
    errorMessage,
}: TableSectionProps) {
    const resendMutation = useMutation({
        mutationFn: async (email: string) => {
            return await resend(email);
        },
    });

    const resendOnClick = (email: string) => {
        resendMutation.mutate(email, {
            onSuccess: () => {
                toast.success('Invitation email resent successfully');
            },
            /* eslint-disable @typescript-eslint/no-explicit-any*/
            onError: (error: any) => {
                toast.error(
                    error.message || 'Failed to resend invitation email',
                );
            },
        });
    };

    if (isLoading) return <Loader />;
    if (isError)
        return (
            <ErrorMessage
                error={errorMessage}
                Textcolor="text-gray-500"
                borderColor="text-gray-300"
            />
        );
    if (clients.length === 0)
        return (
            <ErrorMessage
                error={
                    hasActiveFilters
                        ? 'No results found for current filters'
                        : 'No Clients Found'
                }
                Textcolor="text-gray-500"
                borderColor="text-gray-300"
            />
        );

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="space-y-3 p-3 md:hidden">
                {clients.map((client) => (
                    <div
                        key={client.id}
                        className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="text-sm font-bold text-blue-600">
                                    {client.name || 'N/A'}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {client.client?.projectName || 'N/A'}
                                </p>
                            </div>
                            <span className="rounded-md bg-purple-50 px-2 py-1 text-[11px] font-bold text-purple-600">
                                {client.client?.team?.id ? '1' : '0'} Assigned
                            </span>
                        </div>

                        <p className="mt-2 break-all text-xs text-gray-500">
                            {client.email || 'N/A'}
                        </p>

                        <div className="mt-3 flex items-center gap-2">
                            <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 ${
                                    client.client?.invitationStatus === 'ACTIVE'
                                        ? 'bg-green-50 text-green-600'
                                        : 'bg-blue-50 text-blue-600'
                                }`}
                            >
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        client.client?.invitationStatus === 'ACTIVE'
                                            ? 'bg-green-500'
                                            : 'bg-blue-500'
                                    }`}
                                />
                                {client.client?.invitationStatus || 'N/A'}
                            </span>

                            <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 ${
                                    client.client?.isAllRequestDone === 'ACTIVE'
                                        ? 'bg-green-50 text-green-600'
                                        : 'bg-blue-50 text-blue-600'
                                }`}
                            >
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        client.client?.isAllRequestDone === 'ACTIVE'
                                            ? 'bg-green-500'
                                            : 'bg-blue-500'
                                    }`}
                                />
                                {client.client?.isAllRequestDone || 'N/A'}
                            </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                            <span className="text-xs text-gray-400">
                                {new Date(client.createdAt).toLocaleDateString()}
                            </span>
                            <div className="flex items-center gap-2">
                                {canEditClient && (
                                    <button
                                        onClick={() => {
                                            setClientId(client.id);
                                            setEditDialogFlag(true);
                                        }}
                                        className="text-blue-600 flex items-center gap-1 hover:text-blue-800 transition-colors text-xs font-bold cursor-pointer"
                                    >
                                        <Icons.Edit />
                                        Edit
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={client.client?.invitationStatus === 'ACTIVE'}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        resendOnClick(client.email);
                                    }}
                                    className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-all text-[11px] font-semibold"
                                >
                                    <EmailIcon
                                        className={`w-3.5 h-3.5 transition-transform ${
                                            client.client?.invitationStatus !== 'ACTIVE'
                                                ? 'group-hover:scale-110'
                                                : ''
                                        }`}
                                    />
                                    <span>Resend</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left border-collapse">
                    <thead className="text-center">
                        <tr className="border-b border-gray-100 text-gray-900 text-xs md:text-sm uppercase tracking-wider whitespace-nowrap">
                            <th className="px-3 md:px-6 py-4 md:py-5 font-semibold">
                                Client Name
                            </th>
                            <th className="px-3 md:px-6 py-4 md:py-5 font-semibold">
                                Project Name
                            </th>
                            <th className="px-3 py-4 md:py-5 font-semibold">Email</th>
                            <th className="px-3 py-4 md:py-5 font-semibold">
                                Invitation Status
                            </th>
                            <th className="px-3 md:px-6 text-center py-4 md:py-5 font-semibold">
                                client status
                            </th>
                            <th className="hidden md:table-cell px-6 py-5 font-semibold">
                                Assigned Employees
                            </th>
                            <th className="hidden lg:table-cell px-6 py-5 font-semibold">
                                Created Date
                            </th>
                            <th className="px-3 md:px-6 py-4 md:py-5 font-semibold"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50  text-center">
                        {clients.map((client) => (
                            <tr
                                key={client.id}
                                className="hover:bg-gray-50/50 transition-colors "
                            >
                                <td className="px-3 md:px-6 py-3 md:py-4 text-blue-600 font-semibold text-xs md:text-sm whitespace-nowrap">
                                    {client.name || 'N/A'}
                                </td>
                                <td className="px-3 md:px-6 py-3 md:py-4 text-gray-700 text-xs md:text-sm whitespace-nowrap">
                                    {client.client?.projectName || 'N/A'}
                                </td>
                                <td className="px-3 md:px-6 py-3 md:py-4 text-gray-400 text-xs md:text-sm whitespace-nowrap">
                                    {client.email || 'N/A'}
                                </td>
                                <td className="px-3 md:px-6 py-3 md:py-4">
                                    <div className="flex justify-center items-center">
                                        <span
                                            className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center w-fit gap-1.5 
                                        ${client.client?.invitationStatus === 'ACTIVE' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${client.client?.invitationStatus === 'ACTIVE' ? 'bg-green-500' : 'bg-blue-500'}`}
                                            ></span>
                                            {client.client?.invitationStatus ||
                                                'N/A'}
                                        </span>
                                    </div>
                                </td>

                                <td className="px-3 md:px-6 py-3 md:py-4">
                                    <div className="flex justify-center items-center">
                                        <span
                                            className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center w-fit gap-1.5 
                                                    ${
                                                        client.client
                                                            ?.isAllRequestDone ===
                                                        'ACTIVE'
                                                            ? 'bg-green-50 text-green-600'
                                                            : 'bg-blue-50 text-blue-600'
                                                    }`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${
                                                    client.client
                                                        ?.isAllRequestDone ===
                                                    'ACTIVE'
                                                        ? 'bg-green-500'
                                                        : 'bg-blue-500'
                                                }`}
                                            ></span>
                                            {client.client?.isAllRequestDone ||
                                                'N/A'}
                                        </span>
                                    </div>
                                </td>

                                <td className="hidden md:table-cell px-6 py-4">
                                    <span className="bg-purple-50 text-purple-600 px-3 py-1 rounded-lg whitespace-nowrap text-[11px] font-bold border border-purple-100">
                                        {client.client?.team?.id ? '1' : '0'}{' '}
                                        Assigned
                                    </span>
                                </td>
                                <td className="hidden lg:table-cell px-6 py-4 text-gray-400 text-sm">
                                    {new Date(
                                        client.createdAt,
                                    ).toLocaleDateString()}
                                </td>
                                <td className="px-3 md:px-6 py-3 md:py-4 text-right flex items-center gap-2 md:gap-4 justify-end">
                                    {canEditClient && (
                                        <button
                                            onClick={() => {
                                                setClientId(client.id);
                                                setEditDialogFlag(true);
                                            }}
                                            className="text-blue-600 flex items-center gap-1.5 hover:text-blue-800 transition-colors text-sm font-bold cursor-pointer"
                                        >
                                            <Icons.Edit />
                                            Edit
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        disabled={
                                            client.client?.invitationStatus ===
                                            'ACTIVE'
                                        }
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            resendOnClick(client.email);
                                        }}
                                        className="group inline-flex items-center gap-2 px-4 py-2 rounded-full 
                                            bg-blue-600 text-white 
                                            hover:bg-blue-700 hover:shadow-md 
                                            active:scale-95 
                                            disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed disabled:shadow-none
                                            transition-all duration-200 text-xs font-semibold"
                                    >
                                        <EmailIcon
                                            className={`w-4 h-4 transition-transform ${client.client?.invitationStatus !== 'ACTIVE' ? 'group-hover:scale-110' : ''}`}
                                        />
                                        <span>Resend</span>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
