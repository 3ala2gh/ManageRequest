import toast from 'react-hot-toast';
import { api } from '../../config/axios.config';
import { UserType } from '../../Types/UserType';

export function UseChangeRole(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    users: any,
    setUsers: React.Dispatch<React.SetStateAction<UserType[]>>,
    roleOptions: { id: number; roleName: string }[],
    setSavingUserIds: React.Dispatch<React.SetStateAction<number[]>>,
) {
    const handleRoleChange = async (userId: number, nextRoleId: number) => {
        const previousUsers = users;

        setUsers((prevUsers) =>
            prevUsers.map((user) =>
                user.id === userId
                    ? {
                          ...user,
                          role: {
                              roleName:
                                  roleOptions.find(
                                      (role) => role.id === nextRoleId,
                                  )?.roleName ?? user.role.roleName,
                              id: nextRoleId,
                          },
                      }
                    : user,
            ),
        );

        setSavingUserIds((prev) => [...prev, userId]);

        try {
            await api.patch(`/user/${userId}/role`, {
                userId,
                roleId: nextRoleId,
            });
            toast.success('Role updated successfully');
        } catch (error) {
            setUsers(previousUsers);
            console.error(error);
            toast.error('Failed to update role');
        } finally {
            setSavingUserIds((prev) => prev.filter((id) => id !== userId));
        }
    };
    return { handleRoleChange };
}
