import { z } from 'zod';

export const loginSchema = z.object({
    email: z
        .string({ message: "Email is required" }) 
        .trim()
        .min(1, "Email is required") 
        .email('Invalid Email Address'), 
        
    password: z
        .string({ message: "Password is required" })
        .trim()
        .min(8, "Password must be at least 8 characters long"),
});