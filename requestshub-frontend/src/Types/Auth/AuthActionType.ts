export type AuthActionType =
    | { type: "SET_ROLE"; payload: string | undefined }
    | { type: "SET_PERMISSIONS"; payload: string[] | undefined }
    | { type: "SET_FIRST_LOGIN"; payload: boolean | undefined }
    | { type: "SET_ACCESS_TOKEN"; payload: string | undefined }
    | { type: "RESET_AUTH" };
