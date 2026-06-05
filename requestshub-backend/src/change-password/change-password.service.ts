import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { editPasswordDto } from './dto/editPassword.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ChangePasswordService {
    constructor(private prisma: PrismaService) {}

    async changePassword(userId, editPasswordDto: editPasswordDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (editPasswordDto.newPassword !== editPasswordDto.confirmPassword) {
            throw new BadRequestException('Password do not match');
        }

        const isMatch = await bcrypt.compare(
            editPasswordDto.currentPassword,
            user.password,
        );

        if (!isMatch) {
            throw new BadRequestException('Current Password is incorrect');
        }

        const isSame = await bcrypt.compare(
            editPasswordDto.newPassword,
            user.password,
        );

        if (isSame) {
            throw new BadRequestException(
                'New password must be different from the current password',
            );
        }

        const hasedPassword = await bcrypt.hash(
            editPasswordDto.newPassword,
            10,
        );

        await this.prisma.user.update({
            where: { id: userId },
            data: { password: hasedPassword },
        });

        return { message: 'Password Updated Successfully' };
    }
}
