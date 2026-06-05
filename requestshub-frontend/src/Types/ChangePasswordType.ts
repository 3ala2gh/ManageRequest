import z from "zod";
import { changePasswordSchema } from "../schema/ChangePasswordSchema";

export type ChangePasswordFields = z.infer<typeof changePasswordSchema>;
