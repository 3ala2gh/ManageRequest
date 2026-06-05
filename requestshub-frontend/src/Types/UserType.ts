export type UserType = {
    id: number;
    name: string;
    email: string;
    role: {
        roleName: string;
        id: number;
    };
    teams?: {
        id: number;
        name: string;
        color?: string;
        icon?: string;
    }[];
};
