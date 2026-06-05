import z from 'zod';
import { ResetPasswordRequestSchema } from '../schema/ResetPasswordRequestSchema';

export type ResetPasswordRequestType = z.infer<
    typeof ResetPasswordRequestSchema
>;
