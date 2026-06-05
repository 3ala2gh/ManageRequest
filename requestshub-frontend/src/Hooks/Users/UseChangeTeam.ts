import toast from 'react-hot-toast';
import { api } from '../../config/axios.config';
import { Team } from '../../Types/TeamType';
import { UserType } from '../../Types/UserType';

export function UsechangeTeam(
    users: UserType[],
    setUsers: React.Dispatch<React.SetStateAction<UserType[]>>,
    teamOtions: Team[],
    setSavingUserIds: React.Dispatch<React.SetStateAction<number[]>>,
) {
    const handleTeamChange = async (userId: number, nextTeamIds: number[]) => {
        const previousUsers = users;

        setUsers((prev) =>
            prev.map((user) =>
                user.id === userId
                    ? {
                          ...user,
                          teams: teamOtions
                              .filter((team) => nextTeamIds.includes(team.id))
                              .map((team) => ({
                                  id: team.id,
                                  name: team.name,
                                  color: team.color,
                                  icon: team.icon,
                              })),
                      }
                    : user,
            ),
        );

        setSavingUserIds((prev) => [...prev, userId]);

        try {
            await api.patch(`/user/team`, {
                userId,
                teamIds: nextTeamIds,
            });
            toast.success('Team updated successfully');
        } catch (error) {
            setUsers(previousUsers);
            console.error(error);
            toast.error('Failed to update Team');
        } finally {
            setSavingUserIds((prev) => prev.filter((id) => id !== userId));
        }
    };
    return { handleTeamChange };
}
