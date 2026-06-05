import { useEffect } from 'react';
import { UserType } from '../../Types/UserType';

export function UseRefreshUser(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    user: any,
    setUsers: React.Dispatch<React.SetStateAction<UserType[]>>,
) {
    useEffect(() => {
        if (Array.isArray(user)) {
            setUsers(user);
        }
    }, [user, setUsers]);
}
