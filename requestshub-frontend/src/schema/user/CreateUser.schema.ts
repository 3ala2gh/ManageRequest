import z from 'zod';

export const CreateUserSchema = z.object({
    name: z
        .string()
        .min(3, 'Please enter at least 3 characters')
        .max(30, 'Please enter 30 characters at max'),

    email: z.email('Please enter a valid email address'),

    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Must contain at least one lowercase letter')
        .regex(/\d/, 'Must contain at least one number')
        .regex(
            /[!@#$%^&*(),.?":{}|<>]/,
            'Must contain at least one special character',
        ),

    teamIds: z.array(z.number()).min(1, 'Please select at least one team'),

    roleId: z.number('Please select a role').min(1, 'Please select a role'),
});
export type UserFormData = z.infer<typeof CreateUserSchema>;
