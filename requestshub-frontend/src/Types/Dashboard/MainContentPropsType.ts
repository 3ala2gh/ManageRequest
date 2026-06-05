import { Dispatch, SetStateAction } from 'react';

export type MainContentProps = {
    setIsSidebarOpen: Dispatch<SetStateAction<boolean>>;
    name: string;
    role: string;
};

