import {
    Briefcase,
    Building2,
    Users,
    FileText,
    Paperclip,
    AlarmClock,
} from 'lucide-react';
import { RequestDetails } from '../../../Types/RequestDetails';
import { FiCalendar, FiChevronDown } from 'react-icons/fi';
import { useRequirementsForm } from '../../../Hooks/Request/useRequirementsForm';
import {
    formatDate,
    formatEnumLabel,
    priorityColor,
    statusColor,
} from '../../ui/RequestTagsColor';
import { useAuth } from '../../../Hooks/useAuth';
import { PERMISSIONS } from '../../../constants/permissions';

type Props = {
    request: RequestDetails;
};

export default function RequirementsForm({ request }: Props) {
    const {
        attachment,
        handleSendReminder,
        handleStatusSelect,
        isChangingStatus,
        isLoadingStatuses,
        isSendingReminder,
        isStatusOpen,
        pages,
        selectedStatus,
        setIsStatusOpen,
        statusDropdownRef,
        statusOptions,
        teamMembers,
        teamName,
    } = useRequirementsForm(request);
     const { permissions } = useAuth();
            const permissionSet = new Set(permissions ?? []);
            const canSendReminder = permissionSet.has(PERMISSIONS.SEND_REMINDER);

    return (
        <>
            <div className="overflow-visible rounded-2xl border border-gray-200 bg-white shadow-sm text-left">
                <div
                    className="bg-gray-50
                 px-6 py-5 border-b border-gray-200 space-y-4"
                >
                    <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-500">Project:</span>
                            <span className="font-medium text-gray-900">
                                {request.client.projectName || '-'}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-500">Client:</span>
                            <span className="font-medium text-gray-900">
                                {request.client.user.email || '-'}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <FiCalendar className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-500">Created At:</span>
                            <span className="font-medium text-gray-900">
                                {formatDate(request.createdAt)}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-start">
                        <span className="px-3 py-1  text-black rounded-md text-xs font-medium whitespace-nowrap border border-gray-500">
                            {formatEnumLabel(request.requestType)}
                        </span>

                        <span
                            className={`px-3 py-1 rounded-md text-xs font-medium border whitespace-nowrap ${priorityColor(
                                request.priority,
                            )}`}
                        >
                            {formatEnumLabel(request.priority)}
                        </span>

                        <div className="relative" ref={statusDropdownRef}>
                            <button
                                type="button"
                                onClick={() => setIsStatusOpen((prev) => !prev)}
                                disabled={isChangingStatus || isLoadingStatuses }
                                className="disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                <span
                                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                                        statusColor(selectedStatus.name).wrapper
                                    }`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                            statusColor(selectedStatus.name).dot
                                        }`}
                                    />
                                    {selectedStatus.name}
                                    <FiChevronDown className="ml-0.5 h-3 w-3" />
                                </span>
                            </button>

                            {isStatusOpen && (
                                <div className="absolute center z-20 mt-2 w-52 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                                    <div className="space-y-1">
                                        {statusOptions.map((status) => (
                                            <button
                                                key={status.id}
                                                type="button"
                                                onClick={() =>
                                                    handleStatusSelect(status)
                                                }
                                                className={`w-full rounded-lg px-2 py-1 text-left hover:bg-gray-50 ${
                                                    selectedStatus.id ===
                                                    status.id
                                                        ? 'bg-gray-50'
                                                        : ''
                                                }`}
                                            >
                                                <span
                                                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                                                        statusColor(status.name)
                                                            .wrapper
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            statusColor(
                                                                status.name,
                                                            ).dot
                                                        }`}
                                                    />
                                                    {status.name}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-6 py-6 space-y-6 text-left">
                {/* Description */}
                <div className="text-left">
                    <h3 className="text-xs uppercase tracking-wide font-semibold text-gray-500 mb-2">
                        Description
                    </h3>
                    {request.moreInformation ? (
                        <div
                            className="prose prose-sm max-w-none text-gray-700 leading-relaxed [&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2"
                            dangerouslySetInnerHTML={{
                                __html: request.moreInformation,
                            }}
                        />
                    ) : (
                        <span className="text-sm text-gray-500">
                            No description provided.
                        </span>
                    )}
                </div>

                {/* Team */}
                <div>
                    <h3 className="text-xs uppercase tracking-wide font-semibold text-gray-500 mb-3 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        Team: {teamName}
                    </h3>

                    <div className="flex flex-wrap gap-2">
                        {teamMembers.length > 0 ? (
                            teamMembers.map((member) => (
                                <span
                                    key={member.id}
                                    className="px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg text-sm border border-gray-200 hover:bg-gray-100 transition"
                                >
                                    {member.name}
                                </span>
                            ))
                        ) : (
                            <span className="text-sm text-gray-500">
                                No team members.
                            </span>
                        )}
                    </div>
                </div>

                {/* Pages */}
                <div>
                    <h3 className="text-xs uppercase tracking-wide font-semibold text-gray-500 mb-3 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />
                        Pages
                    </h3>

                    <div className="flex flex-wrap gap-2">
                        {pages.length > 0 ? (
                            pages.map((page) => (
                                <span
                                    key={page.id}
                                    className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-sm border border-purple-200"
                                >
                                    {page.pageName}
                                </span>
                            ))
                        ) : (
                            <span className="text-sm text-gray-500">
                                No pages provided.
                            </span>
                        )}
                    </div>
                </div>

                {/* Attachments */}
                <div>
                    <h3 className="text-xs uppercase tracking-wide font-semibold text-gray-500 mb-3 flex items-center gap-1">
                        <Paperclip className="w-3.5 h-3.5" />
                        Attachments ({attachment ? 1 : 0})
                    </h3>

                    <div className="space-y-2">
                        {attachment ? (
                            attachment.isImage ? (
                                <a
                                    href={attachment.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block w-fit rounded-lg border border-gray-200 bg-gray-50 p-2 transition hover:bg-gray-100"
                                >
                                    <img
                                        src={attachment.url}
                                        alt={attachment.name}
                                        className="max-h-64 max-w-full rounded-md object-contain"
                                    />
                                    <span className="mt-2 block text-sm text-blue-600 hover:text-blue-800">
                                        {attachment.name}
                                    </span>
                                </a>
                            ) : (
                                <a
                                    href={attachment.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-2 rounded-md transition-colors"
                                >
                                    <Paperclip className="w-3.5 h-3.5" />
                                    {attachment.name}
                                </a>
                            )
                        ) : (
                            <span className="text-sm text-gray-500">
                                No attachments provided.
                            </span>
                        )}
                    </div>
                </div>
                <div className="pt-2 flex justify-end">
                    {canSendReminder && (
                    <button
                        type="button"
                        onClick={handleSendReminder}
                        disabled={isSendingReminder}
                        className="inline-flex items-center gap-2 rounded-lg  bg-black px-4 py-2 text-sm font-semibold text-white  transition-all  disabled:cursor-not-allowed "
                    >
                        <AlarmClock className="h-4 w-4" />
                        {isSendingReminder ? 'Sending...' : 'Send Reminder'}
                    </button>
                    )}
                </div>
            </div>
        </>
    );
}
