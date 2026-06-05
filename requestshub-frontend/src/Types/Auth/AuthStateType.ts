export type AuthStateType = {
    role: string | undefined;
    permissions: string[] | undefined;
    isFirstLogin: boolean | undefined;
    accessToken: string | undefined;
};
