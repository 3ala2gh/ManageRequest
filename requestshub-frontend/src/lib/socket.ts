// src/lib/socket.ts
import { io } from 'socket.io-client';

const apiUrl = import.meta.env.VITE_API_URL as string;
const normalizedApiUrl = apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
const socketBaseUrl = normalizedApiUrl.replace(/\/api$/, '');

export const socket = io(socketBaseUrl, {
    path: '/socket.io',
    withCredentials: true,
    autoConnect: false,
    transports: ['websocket', 'polling'],
});
