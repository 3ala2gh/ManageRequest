import { useState } from 'react';
import { GrAttachment } from 'react-icons/gr';
import { FiChevronDown } from 'react-icons/fi';
import { priorityColor, statusColor } from '../ui/RequestTagsColor';

type RequestRowProps = {
    request: {
        id: number;
        requestTitle: string;
        requestType: string;
        clientName: string;
        clientEmail: string;
        pages?: Array<string | { id: number; pageName: string }>;

        priority: string;
        attachment?: string;
        attachmentOriginalName: string;

        status?: { name: string; id: number };
    };
};

export default function RequestRow({ request }: RequestRowProps) {
    const [open, setOpen] = useState(false);

    const pageNames = Array.isArray(request.pages)
        ? request.pages
              .map((page) => (typeof page === 'string' ? page : page.pageName))
              .filter(Boolean)
        : [];

    return (
        <tr className="transition-colors hover:bg-gray-50/70">
            <td className="px-6 py-4 text-center text-sm font-semibold whitespace-nowrap text-blue-600">
                {`REQ-${request.id}`}
            </td>
            <td className="px-6 py-4 text-center text-sm text-gray-800">
                {request.requestTitle}
            </td>
            <td className="px-6 py-4 text-center text-sm text-gray-700">
                {request.requestType.toLowerCase()}
            </td>

            <td className="px-6 py-4 relative text-gray-700 text-sm">
                <div
                    className="flex items-center justify-center gap-2"
                    onClick={() => {
                        if (pageNames.length > 1) {
                            setOpen(!open);
                        }
                    }}
                >
                    <span>{pageNames[0]?.toLowerCase() || '-'}</span>

                    {pageNames.length > 1 && (
                        <FiChevronDown
                            className={`transition-transform ${open ? 'rotate-180' : ''}`}
                        />
                    )}
                </div>

                {open && pageNames.length > 1 && (
                    <div className="absolute z-10 mt-2 bg-[#9e9e9e] text-white text-xs rounded-md shadow-md">
                        {pageNames.map((page, index) => (
                            <div key={index} className="px-3 py-2 text-sm ">
                                {page.toLowerCase()}
                            </div>
                        ))}
                    </div>
                )}
            </td>

            <td className="px-6 py-4 text-sm font-medium text-gray-700">
                <div className="relative group flex justify-center gap-2">
                    <GrAttachment className="cursor-pointer text-sm" />

                    <span>{request.attachment ? 1 : 0}</span>

                    {request.attachment && (
                        <div className="absolute bottom-full mb-1 hidden group-hover:block">
                            {/* Tooltip box */}
                            <div className="bg-[#9e9e9e] text-white text-xs px-1 py-1 rounded-md ">
                                {request.attachmentOriginalName}
                            </div>
                        </div>
                    )}
                </div>
            </td>
            <td className="px-6 py-5 text-center">
                <span
                    className={`inline-flex items-center whitespace-nowrap rounded-lg px-3 py-1 text-xs font-bold ${priorityColor(
                        request.priority,
                    )}`}
                >
                    {request.priority.toLowerCase()}
                </span>
            </td>

            <td className="px-6 py-4 text-center">
                <span
                    className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
                        statusColor(request.status?.name ?? '').wrapper
                    }`}
                >
                    <span
                        className={`h-2 w-2 rounded-full ${statusColor(request.status?.name ?? '').dot}`}
                    ></span>
                    {request.status?.name?.toLowerCase()}
                </span>
            </td>
        </tr>
    );
}
