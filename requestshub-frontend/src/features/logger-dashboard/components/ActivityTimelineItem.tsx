import { AuditLogItem } from '../../../api/auditLog/auditLog';
import { formatAuditTimestamp } from '../utils/formatAuditTimestamp';

const formatActionLabel = (value: string) =>
    value
        .toLowerCase()
        .split('_')
        .join(' ');

const getEventText = (log: AuditLogItem) => {
    const actor = log.actorName || 'Unknown user';
    const label = log.itemLabel ? ` (${log.itemLabel})` : '';

    switch (log.action) {
        case 'USER_CREATED':
            return `${actor} added a new user${label}`;
        case 'USER_ROLE_UPDATED':
            return `${actor} updated a user role${label}`;
        case 'USER_TEAM_UPDATED':
            return `${actor} updated a user team${label}`;
        case 'CLIENT_CREATED':
            return `${actor} created a client${label}`;
        case 'CLIENT_UPDATED':
            return `${actor} updated a client${label}`;
        case 'TEAM_CREATED':
            return `${actor} created a team${label}`;
        case 'TEAM_UPDATED':
            return `${actor} updated a team${label}`;
        case 'ROLE_CREATED':
            return `${actor} created a role${label}`;
        case 'ROLE_UPDATED':
            return `${actor} updated a role${label}`;
        case 'ASSIGN_USER_TO_REQUEST':
            return `${actor} assigned a request${label}`;
        case 'LOGGED_IN':
            return `${actor} logged in${label}`;
        case 'LOGGED_OUT':
            return `${actor} logged out${label}`;
        default:
            return `${actor} performed ${formatActionLabel(log.action)}${label}`;
    }
};

type Props = {
    row: AuditLogItem;
};

export default function ActivityTimelineItem({ row }: Props) {
    const eventText = getEventText(row);
    const timeText = formatAuditTimestamp(row.createdAt);

    return (
        <div className="relative">
            <span className="absolute -left-[30px] top-4 h-3 w-3 rounded-full border-2 border-white bg-blue-500 shadow" />
            <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                <div className="flex items-start justify-between gap-4">
                    <p className="text-sm text-gray-800">{eventText}</p>
                    <span className="whitespace-nowrap text-xs text-gray-500">
                        {timeText}
                    </span>
                </div>
            </div>
        </div>
    );
}
