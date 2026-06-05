import { user } from './clientType';

export type Team = {
    id: number;
    name: string;
    color: string;
    icon: string;
    users: user[];
};
