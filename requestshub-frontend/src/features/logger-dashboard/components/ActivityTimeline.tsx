import { AuditLogItem } from '../../../api/auditLog/auditLog';
import ActivityTimelineItem from './ActivityTimelineItem';

type Props = {
    rows: AuditLogItem[];
    hasActiveFilters: boolean;
};

export default function ActivityTimeline({ rows, hasActiveFilters }: Props) {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-600">
                Activity Timeline
            </h2>
            <div className="relative pl-8">
                <div className="absolute bottom-0 left-3 top-0 w-px bg-gray-200" />
                <div className="space-y-4">
                    {rows.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                            {hasActiveFilters
                                ? 'No results found for current filters'
                                : 'No activity logs yet'}
                        </div>
                    ) : (
                        rows.map((row) => (
                            <ActivityTimelineItem key={row.id} row={row} />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
