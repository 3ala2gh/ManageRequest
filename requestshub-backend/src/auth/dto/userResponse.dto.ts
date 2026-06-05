import { Prisma } from '../../generated/prisma/client';

type UserWithRole = Prisma.UserGetPayload<{
    include: { role: { include: { permissions: true } } };
}>;

export class UserResponseDto {
    id!: number;
    name!: string;
    email!: string;
    phoneNumber!: string;
    role!: string;
    permissions!: string[];
    isFirstLogin?: boolean;

    constructor(user: UserWithRole) {
        this.id = user.id;
        this.name = user.name;
        this.email = user.email;
        this.phoneNumber = user.phoneNumber || '';
        this.role = user.role.roleName;
        this.permissions = user.role.permissions.map((permission) => permission.name);
    }
}
