import z from 'zod';

export const ResetPasswordRequestSchema = z.object({
    email: z.string(),
});
