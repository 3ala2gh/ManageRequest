import { User } from 'lucide-react';
import { FiCalendar } from 'react-icons/fi';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState } from 'react';
import { ReqDashItem } from '../../Types/ReqDashItem';
import { formatDate, priorityColor } from '../ui/RequestTagsColor';
import Assign from './assign';
import { getInitialsName } from '../../Hooks/common/GetInitialName';

type Props = {
    request: ReqDashItem;
    dndId: string;
    onRequestClick: (requestId: number) => void;
};

export default function ReqDashCard({ request, dndId, onRequestClick }: Props) {
    const [isAssignOpen, setIsAssignOpen] = useState(false);
    const [assignedNameOverride, setAssignedNameOverride] = useState('');
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: dndId });
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.7 : 1,
    };

    const assignedName = assignedNameOverride || request.user?.name || '';
    const InitialName = getInitialsName(assignedName);

    return (
        <article
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onRequestClick(request.id)}
            className="w-full rounded-2xl border border-gray-100 bg-white p-4 shadow-sm cursor-pointer"
        >
            <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500">
                        {`${request.client?.projectName}-${request.id}`}
                    </span>
                    <span className="rounded-full border border-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                        {request.requestType.toLowerCase()}
                    </span>
                </div>
            </div>

            <h3 className="mb-2 text-md text-left font-bold leading-snug text-gray-900">
                {request.requestTitle}
            </h3>

            <div className="mb-3 flex items-center gap-1.5 text-xs text-gray-500">
                <FiCalendar className="h-4 w-4" />
                <span>{formatDate(request.createdAt)}</span>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${priorityColor(request.priority)}`}
                >
                    {request.priority}
                </span>
                <div className="relative flex items-center gap-3 text-gray-500">
                    <button
                        type="button"
                        aria-label="Assign ticket"
                        title="Assign ticket"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsAssignOpen((prev) => !prev);
                        }}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-500 shadow-sm transition-colors hover:bg-gray-100 hover:text-gray-700"
                    >
                        {assignedName ? (
                            <span className="text-xs font-bold">
                                {InitialName}
                            </span>
                        ) : (
                            <User className="h-5 w-5" />
                        )}
                    </button>

                    {isAssignOpen && (
                        <div
                            className="absolute left-1/2 top-[calc(100%+8px)] z-30 -translate-x-1/2"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Assign
                                teamId={request.client?.teamId}
                                requestId={request.id}
                                onAssigned={(name) => {
                                    setAssignedNameOverride(name);
                                    setIsAssignOpen(false);
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}
