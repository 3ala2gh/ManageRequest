import { AuthResponseType } from '../../Types/Auth/AuthResponseType';
import { clearStoredAuth, setStoredAuthState } from '../../config/auth';
import { socket } from '../../lib/socket';

export const UseAuthHook = () => {
    const setAuth = (data: AuthResponseType) => {
        setStoredAuthState({
            accessToken: data.accessToken,
            me: {
                role: data.role,
                permissions: data.permissions ?? [],
                isFirstLogin: data.isFirstLogin ?? false,
            },
        });
    };

    const logout = () => {
        socket.disconnect();
        clearStoredAuth();
    };

    return { setAuth, logout };
};
