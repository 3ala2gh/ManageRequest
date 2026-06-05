import { AuthActionType } from "./AuthActionType";
import { AuthStateType } from "./AuthStateType";

export type AuthContextType = AuthStateType & {
    setRole: (role: string | undefined) => void;
    setPermissions: (permissions: string[] | undefined) => void;
    setIsFirstLogin: (isFirstLogin: boolean | undefined) => void;
    setAccessToken: (accessToken: string | undefined) => void;
    dispatch: React.Dispatch<AuthActionType>;
    resetAuth: () => void;
};
