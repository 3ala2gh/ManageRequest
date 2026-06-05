import { UseAssign } from '../../Hooks/Users/UseAssign';

type Props = {
    teamId?: number | null;
    requestId: number;
    onAssigned?: (name: string) => void;
};

export default function Assign({ teamId, requestId, onAssigned }: Props) {
    const {
        teamUsers,
        isLoadingTeamUsers,
        isErrorTeamUsers,
        assignRequestToUser,
        isAssigning,
    } = UseAssign(teamId!);

    if (!teamId) {
        return (
            <div className="w-72 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-lg">
                No team assigned.
            </div>
        );
    }

    if (isLoadingTeamUsers) {
        return (
            <div className="w-72 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                <div className="border-b border-gray-100 bg-gray-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Assign To
                </div>
                <div className="flex h-64 items-center justify-center px-4 text-center text-sm font-medium text-gray-600">
                    Loading team users...
                </div>
            </div>
        );
    }

    if (isErrorTeamUsers) {
        return (
            <div className="w-72 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-medium text-red-600 shadow-lg">
                Failed to load team users.
            </div>
        );
    }

    if (teamUsers.length === 0) {
        return (
            <div className="w-72 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-lg">
                No members in this team.
            </div>
        );
    }

    return (
        <div className="w-72 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
            <div className="border-b border-gray-100 bg-gray-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Assign To
            </div>
            <div className="max-h-64 overflow-y-auto py-1">
                {teamUsers.map((member) => (
                    <button
                        key={member.id}
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            assignRequestToUser(
                                { requestId, assigneeUserId: member.id },
                                {
                                    onSuccess: (res) =>
                                        onAssigned?.(
                                            res?.request?.user?.name ??
                                                member.name,
                                        ),
                                },
                            );
                        }}
                        disabled={isAssigning}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-blue-50 hover:text-blue-700 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-[11px] font-semibold text-gray-600">
                            {member.name
                                .split(' ')
                                .map((part) => part[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase()}
                        </span>
                        {member.name}
                    </button>
                ))}
            </div>
        </div>
    );
}
