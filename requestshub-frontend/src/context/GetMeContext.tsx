import { createContext, ReactNode, useContext, useState } from 'react';
import { UserType } from '../Types/UserType';

export type GetMeContextType = {
    user: UserType | null;
    setUser: (user: UserType | null) => void;
};

export const GetMeContext = createContext<GetMeContextType | null>(null);

export default function GetMeProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<UserType | null>(
        JSON.parse(sessionStorage.getItem('me') || 'null'),
    );

    return (
        <GetMeContext.Provider value={{ user, setUser }}>
            {children}
        </GetMeContext.Provider>
    );
}

export function useUser() {
    const context = useContext(GetMeContext);
    if (!context) {
        throw new Error('Component not in Provider');
    }
    return context;
}
