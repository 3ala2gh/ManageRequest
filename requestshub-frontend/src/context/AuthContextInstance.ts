import { createContext } from 'react';
import { AuthContextType } from '../Types/Auth/AuthContextType';

export const AuthContext = createContext<AuthContextType | null>(null);
