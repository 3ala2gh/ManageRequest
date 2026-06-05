import type { Request } from 'express';

export type AuthPayload = {
    userId: number;
    role?: string;
    permissions?: string[];
};

export type AuthenticatedRequest = Request & {
    payload?: AuthPayload;
};
