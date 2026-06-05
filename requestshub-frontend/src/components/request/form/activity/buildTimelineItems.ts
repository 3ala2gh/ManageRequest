import { formatRoleName } from '../../../../Hooks/Request/Format';
import { RequestDetails } from '../../../../Types/RequestDetails';
import { TimelineItem } from '../../../../Types/TimeLineItemType';

export const buildTimelineItems = (request: RequestDetails): TimelineItem[] => {
    const notes = (request.notes ?? []).map((item) => ({
        type: 'note' as const,
        id: `note-${item.id}`,
        createdAt: item.createdAt,
        note: item.note,
        actorName: item.author.name,
        actorRole: formatRoleName(item.author.role.roleName),
    }));

    const statusChanges = (request.history ?? []).map((item) => ({
        type: 'status' as const,
        id: `status-${item.id}`,
        createdAt: item.createdAt,
        fromStatus: item.fromStatus,
        toStatus: item.toStatus,
        actorName: item.changedByUser.name,
        actorRole: formatRoleName(item.changedByUser.role.roleName),
    }));

    return [...notes, ...statusChanges].sort(
        (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
};
