import axios from 'axios';
import {
    getAccessToken,
    getStoredMe,
    clearStoredAuth,
    setStoredAuthState,
} from './auth';

const envBaseURL = import.meta.env.VITE_API_URL;

if (!envBaseURL) {
    throw new Error('VITE_API_URL is missing');
}

const baseURL = envBaseURL.endsWith('/') ? envBaseURL.slice(0, -1) : envBaseURL;

export const api = axios.create({
    baseURL,
    withCredentials: true,
});

const isAuthRequest = (url?: string) => {
    if (!url) return false;
    if(url.includes("auth/getme"))return false
    return url.startsWith('/auth') || url.includes('/api/auth');
};

api.interceptors.request.use((config) => {
    if (isAuthRequest(config.url)) {
        return config;
    }

    const token = getAccessToken();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

async function refreshAccessToken() {
    try {
        const res = await fetch(`${baseURL}/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
        });

        if (!res.ok) return false;

        const data = await res.json();
        const existingMe = getStoredMe() ?? {};

        setStoredAuthState({
            accessToken: data.accessToken,
            me: {
                ...existingMe,
                role: data.role,
                permissions: data.permissions ?? existingMe.permissions ?? [],
                isFirstLogin:
                    data.isFirstLogin ?? existingMe.isFirstLogin ?? false,
            },
        });

        return true;
    } catch {
        return false;
    }
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (
            !originalRequest ||
            isAuthRequest(originalRequest.url)
        ) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            const refreshed = await refreshAccessToken();

            if (!refreshed) {
                clearStoredAuth();
                window.location.href = '/login';
                return Promise.reject(error);
            }

            const newToken = getAccessToken();

            if (newToken) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }

            return api(originalRequest);
        }

        return Promise.reject(error);
    },
);
