import { useContext } from 'react';
import { AuthContext } from '../context/AuthContextInstance';

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('Component not in Proivder');
    }

    return context;
}
