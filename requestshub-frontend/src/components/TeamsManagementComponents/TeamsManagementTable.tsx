import { PERMISSIONS } from '../../constants/permissions';
import { useAuth } from '../../Hooks/useAuth';
import { TeamsManagementItem } from '../../Pages/TeamsManagement';
import { Icons } from '../../Svg/Icons';

type Props = {
    teams: TeamsManagementItem[];
    onViewTeam: (team: TeamsManagementItem) => void;
    onEditTeam: (team: TeamsManagementItem) => void;
};

const TeamsManagementTable = ({ teams, onViewTeam, onEditTeam }: Props) => {
     const { permissions } = useAuth();
            const permissionSet = new Set(permissions ?? []);
            const canEditTeam = permissionSet.has(PERMISSIONS.EDIT_TEAM);
    return (
        <>
            {teams.map((team) => (
                <tr key={team.id} className="text-sm text-gray-700">
                    <td className="px-6 py-4 font-semibold text-blue-600">
                        {team.id}
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900">
                        {team.name}
                    </td>
                    <td className="px-6 py-4">
                        <div className="flex items-center justify-center">
                            <span
                                className="h-3 w-3 rounded-full border border-gray-200"
                                style={{
                                    backgroundColor: team.color,
                                }}
                            />
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <div className="flex justify-center">
                            <span className="inline-flex rounded-lg border border-gray-200 p-2 text-gray-700">
                                <Icons.TeamPathIcon
                                    path={team.icon}
                                    className="h-5 w-5"
                                />
                            </span>
                        </div>
                    </td>
                    <td className="px-6 py-4">{team.users?.length ?? 0}</td>
                    <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => onViewTeam(team)}
                                className="pr-4 text-blue-600 flex items-center gap-1.5 hover:text-blue-800 transition-colors text-sm font-bold cursor-pointer"
                            >
                                <Icons.EyeIcon />
                                View
                            </button>
{canEditTeam &&(
                            <button
                                type="button"
                                onClick={() => onEditTeam(team)}
                                className=" text-blue-600 flex items-center gap-1.5 hover:text-blue-800 transition-colors text-sm font-bold cursor-pointer"
                            >
                                <Icons.Edit />
                                Edit
                            </button>
                            )}
                        </div>
                    </td>
                </tr>
            ))}
        </>
    );
};

export default TeamsManagementTable;
