import { isValidPhoneNumber } from 'libphonenumber-js';
import z from 'zod';

export const CreateClientSchema = z.object({
    name: z
        .string()
        .min(3, 'Please enter at least 3 characters')
        .max(25, 'Please enter 25 characters at max'),

    email: z.email('Please enter a valid email address'),
    projectName: z
        .string()
        .min(3, 'Please enter at least 3 characters')
        .max(50, 'Please enter 50 characters at max'),
    phoneNumber: z
        .string()
        .optional()
        .refine((value) => !value || isValidPhoneNumber(value), {
            message: 'Invalid phone number',
        }),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters long')
        .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
        .regex(/\d/, 'Must contain at least one number')
        .regex(
            /[!@#$%^&*(),.?":{}|<>]/,
            'Must contain at least one special character',
        ),
    pages: z.preprocess(
        (value) => (Array.isArray(value) ? value : []),
        z.array(z.string()).min(1, 'Please select a page'),
    ),
    teamId: z.preprocess(
        (value) =>
            value === undefined || value === null || value === ''
                ? undefined
                : value,
        z.coerce.number({
            error: 'Please select a team',
        }),
    ),

    morePages: z.string().min(0).optional().nullable(),
});
export type ClientFormData = z.input<typeof CreateClientSchema>;
