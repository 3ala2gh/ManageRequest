import { ReactNode, useEffect, useReducer } from "react";
import { AuthStateType } from "../Types/Auth/AuthStateType";
import { AuthActionType } from "../Types/Auth/AuthActionType";
import {
    clearStoredAuth,
    getStoredAuthSnapshot,
    subscribeToAuthStorage,
} from "../config/auth";
import { AuthContext } from "./AuthContextInstance";

const initialState: AuthStateType = getStoredAuthSnapshot();

function authReducer(
    state: AuthStateType,
    action: AuthActionType,
): AuthStateType {
    switch (action.type) {
        case "SET_ROLE":
            return { ...state, role: action.payload };

        case "SET_PERMISSIONS":
            return { ...state, permissions: action.payload };

        case "SET_FIRST_LOGIN":
            return { ...state, isFirstLogin: action.payload };

        case "SET_ACCESS_TOKEN":
            return { ...state, accessToken: action.payload };

        case "RESET_AUTH":
            return {
                role: undefined,
                permissions: undefined,
                isFirstLogin: undefined,
                accessToken: undefined,
            };

        default:
            return state;
    }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(authReducer, initialState);

    useEffect(() => {
        const syncFromStorage = () => {
            const snapshot = getStoredAuthSnapshot();
            dispatch({ type: "SET_ROLE", payload: snapshot.role });
            dispatch({
                type: "SET_PERMISSIONS",
                payload: snapshot.permissions,
            });
            dispatch({
                type: "SET_FIRST_LOGIN",
                payload: snapshot.isFirstLogin,
            });
            dispatch({
                type: "SET_ACCESS_TOKEN",
                payload: snapshot.accessToken,
            });
        };

        return subscribeToAuthStorage(syncFromStorage);
    }, []);

    const setRole = (role: string | undefined) => {
        dispatch({ type: "SET_ROLE", payload: role });
    };

    const setPermissions = (permissions: string[] | undefined) => {
        dispatch({ type: "SET_PERMISSIONS", payload: permissions });
    };

    const setIsFirstLogin = (isFirstLogin: boolean | undefined) => {
        dispatch({ type: "SET_FIRST_LOGIN", payload: isFirstLogin });
    };

    const setAccessToken = (accessToken: string | undefined) => {
        dispatch({ type: "SET_ACCESS_TOKEN", payload: accessToken });
    };

    const resetAuth = () => {
        clearStoredAuth();
    };

    return (
        <AuthContext.Provider
            value={{
                ...state,
                setRole,
                setPermissions,
                setIsFirstLogin,
                setAccessToken,
                resetAuth,
                dispatch,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
