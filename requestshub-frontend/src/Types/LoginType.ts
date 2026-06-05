import { z } from 'zod';
import { loginSchema } from '../schema/LoginSchema';

export type LoginFieldsType = z.infer<typeof loginSchema>;
