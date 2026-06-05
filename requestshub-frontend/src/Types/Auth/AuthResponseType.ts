export type AuthResponseType = {
    accessToken: string;
    isFirstLogin: boolean | undefined;
    role: string;
    permissions?: string[];
};
