import { TeamsManagementItem } from '../../Pages/TeamsManagement';

import Loader from '../SharedComponents/Loader';
import { useGetTeamUsers } from '../../Hooks/Teams/useGetTeamUsers';
import { getInitialsName } from '../../Hooks/common/GetInitialName';
import { TeamUser } from '../../Types/Teams Management/TeamsManagementResponseType';

type Props = {
    selectedTeam: TeamsManagementItem | null;
};

const normalizeStatus = (value?: string) => value?.trim().toLowerCase() ?? '';

const getStatusCounts = (member: TeamUser) => {
    let toDoCount = 0;
    let completedCount = 0;
    let inProgressCount = 0;

    if (Array.isArray(member.statusCounts) && member.statusCounts.length > 0) {
        member.statusCounts.forEach((status: NonNullable<TeamUser['statusCounts']>[number]) => {
            const statusName = normalizeStatus(status.statusName ?? status.name);
            const count = status.count ?? 0;

            if (statusName === 'to do' || statusName === 'todo') {
                toDoCount += count;
                return;
            }

            if (statusName === 'done' || statusName === 'completed') {
                completedCount += count;
                return;
            }

            inProgressCount += count;
        });

        return { toDoCount, inProgressCount, completedCount };
    }

    return {
        toDoCount: member.toDoCount ?? 0,
        inProgressCount: member.inProgressCount ?? 0,
        completedCount: member.doneCount ?? member.completedCount ?? 0,
    };
};

const TeamViewForm = ({ selectedTeam }: Props) => {
    const { data: teamUsers = [], isLoading } = useGetTeamUsers(
        selectedTeam?.id,
    );

    if (isLoading) {
        return (
            <div className="py-4">
                <Loader />
            </div>
        );
    }

    return teamUsers.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {teamUsers.map((member) => {
                const { toDoCount, inProgressCount, completedCount } =
                    getStatusCounts(member);

                return (
                <div
                    key={member.id}
                    className="rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm"
                >
                    <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
                                {getInitialsName(member.name)}
                            </div>
                            <div>
                                <p className="text-base font-semibold text-gray-900">
                                    {member.name}
                                </p>
                                {member.role?.roleName && (
                                    <p className="text-xs text-gray-500">
                                        {member.role.roleName}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                    <p className="break-all text-sm text-gray-600">
                        {member.email || 'No email'}
                    </p>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                        <div className="rounded-xl border border-gray-50 bg-gray-50 p-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-blue-700">
                                To Do
                            </p>
                            <p className="mt-1 text-xl font-bold text-black-900">
                                {toDoCount}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-50 bg-gray-50 p-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-amber-700">
                                In Progress
                            </p>
                            <p className="mt-1 text-xl font-bold text-black-900">
                                {inProgressCount}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-50 bg-gray-50 p-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-green-700">
                                Completed
                            </p>
                            <p className="mt-1 text-xl font-bold text-black-900">
                                {completedCount}
                            </p>
                        </div>
                    </div>
                </div>
                );
            })}
        </div>
    ) : (
        <p className="text-center text-gray-500">
            This team has no members yet.
        </p>
    );
};

export default TeamViewForm;
