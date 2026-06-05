import { z } from 'zod';

const settingSchema = z
    .object({
        currentPassword: z
            .string()
            .trim()
            .min(1, 'Current password is required'),

        newPassword: z
            .string()
            .min(1, 'New password is required')
            .min(8, 'New password must be at least 8 characters')
            .max(24, 'New password must be at most 24 characters')
            .regex(
                /[A-Z]/,
                'New password must contain at least one uppercase letter',
            )
            .regex(
                /[a-z]/,
                'New password must contain at least one lowercase letter',
            )
            .regex(/[0-9]/, 'New password must contain at least one number')
            .regex(
                /[!@#$%^&*(),.?":{}|<>]/,
                'New password must contain at least one special character',
            ),

        confirmPassword: z.string().min(1, 'Confirm password is required'),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });

export default settingSchema;

export type SettingFormInput = z.input<typeof settingSchema>;
export type SettingFormData = z.output<typeof settingSchema>;
