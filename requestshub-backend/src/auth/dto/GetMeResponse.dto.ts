import { Prisma } from '../../generated/prisma/client';

type UserWithRoleAndClient = Prisma.UserGetPayload<{
    include: { role: { include: { permissions: true } }; client: true };
}>;

export class GetMeResponseDto {
    id!: number;
    name!: string;
    email!: string;
    role!: string;
    permissions!: string[];
    isFirstLogin?: boolean;

    constructor(user: UserWithRoleAndClient) {
        this.id = user.id;
        this.name = user.name;
        this.email = user.email;
        this.role = user.role.roleName;
        this.permissions = user.role.permissions.map((permission) => permission.name);
        this.isFirstLogin = user.isFirstLogin;
    }
}
