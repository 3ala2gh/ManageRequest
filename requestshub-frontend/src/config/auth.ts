const ACCESS_TOKEN_KEY = 'accessToken';
const ME_KEY = 'me';
const AUTH_STORAGE_EVENT = 'auth-storage-updated';

type DecodedAccessToken = {
    userId: number;
    role?: string;
    permissions?: string[];
    exp?: number;
    iat?: number;
};

type StoredMe = {
    role?: string;
    permissions?: string[];
    isFirstLogin?: boolean;
    [key: string]: unknown;
};

type StoredAuthState = {
    accessToken?: string | null;
    me?: StoredMe | null;
};

const decodeBase64Url = (value: string) => {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(
        normalized.length + ((4 - (normalized.length % 4)) % 4),
        '=',
    );

    return atob(padded);
};

export const decodeAccessToken = (
    token?: string | null,
): DecodedAccessToken | null => {
    if (!token) {
        return null;
    }

    try {
        const [, payload] = token.split('.');
        if (!payload) {
            return null;
        }

        return JSON.parse(decodeBase64Url(payload)) as DecodedAccessToken;
    } catch {
        return null;
    }
};

export const getAccessToken = () => sessionStorage.getItem(ACCESS_TOKEN_KEY);

export const getStoredMe = (): StoredMe | undefined => {
    const raw = sessionStorage.getItem(ME_KEY);
    if (!raw) {
        return undefined;
    }

    try {
        return JSON.parse(raw) as StoredMe;
    } catch {
        return undefined;
    }
};

export const getStoredAuthSnapshot = () => {
    const accessToken = getAccessToken() ?? undefined;
    const decoded = decodeAccessToken(accessToken);
    const me = getStoredMe();

    return {
        accessToken,
        role: me?.role ?? decoded?.role ?? undefined,
        permissions: me?.permissions ?? decoded?.permissions ?? undefined,
        isFirstLogin: me?.isFirstLogin ?? undefined,
    };
};

const emitAuthStorageUpdated = () => {
    window.dispatchEvent(new CustomEvent(AUTH_STORAGE_EVENT));
};

export const subscribeToAuthStorage = (listener: () => void) => {
    window.addEventListener(AUTH_STORAGE_EVENT, listener);

    return () => {
        window.removeEventListener(AUTH_STORAGE_EVENT, listener);
    };
};

export const setStoredAuthState = (state: StoredAuthState) => {
    if ('accessToken' in state) {
        if (state.accessToken) {
            sessionStorage.setItem(ACCESS_TOKEN_KEY, state.accessToken);
        } else {
            sessionStorage.removeItem(ACCESS_TOKEN_KEY);
        }
    }

    if ('me' in state) {
        if (state.me) {
            sessionStorage.setItem(ME_KEY, JSON.stringify(state.me));
        } else {
            sessionStorage.removeItem(ME_KEY);
        }
    }

    emitAuthStorageUpdated();
};

export const setStoredMe = (value: unknown | null) => {
    if (value === null) {
        sessionStorage.removeItem(ME_KEY);
    } else {
        sessionStorage.setItem(ME_KEY, JSON.stringify(value));
    }
    emitAuthStorageUpdated();
};

export const clearAccessToken = () => {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    emitAuthStorageUpdated();
};

export const clearStoredAuth = () => {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(ME_KEY);
    emitAuthStorageUpdated();
};
