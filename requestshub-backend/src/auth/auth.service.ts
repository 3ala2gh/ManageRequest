import {
    BadRequestException,
    HttpException,
    HttpStatus,
    Injectable,
    InternalServerErrorException,
    UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import bcrypt from 'bcrypt';
import { LoginDto } from './dto/userLogin.dto';
import { AuthResponseDto } from './dto/authResponse.dto';
import { JwtService } from '@nestjs/jwt';
import { UserResponseDto } from './dto/userResponse.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { GetMeResponseDto } from './dto/GetMeResponse.dto';
import { ResetPasswordRequestDto } from './dto/ResetPasswordRequest.dto';
import { MailService } from '../mail/mail.service';
import { ResetPasswordDto } from './dto/ResetPassword.dto';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AUDIT_ACTIONS } from '../audit-log/audit-actions.constants';
import { Prisma } from '../generated/prisma/client';

const DUMMY_PASSWORD_HASH =
    '$2b$10$k30ASMUm5iWqFsdO6y6TKe049coHaOLxz8aVbyKSvr/HGWFNIyrGu';
const DEFAULT_MIN_LOGIN_RESPONSE_MS = 350;

type UserWithRolePermissions = Prisma.UserGetPayload<{
    include: { role: { include: { permissions: true } } };
}>;

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private mailer: MailService,
        private auditLogService: AuditLogService,
    ) {}

    private getMinLoginResponseMs() {
        const parsed = Number.parseInt(
            process.env.AUTH_MIN_LOGIN_RESPONSE_MS ?? '',
            10,
        );

        if (!Number.isFinite(parsed) || parsed < 0) {
            return DEFAULT_MIN_LOGIN_RESPONSE_MS;
        }

        return parsed;
    }

    private async applyMinimumLoginDelay(startTimeMs: number) {
        const elapsedMs = Date.now() - startTimeMs;
        const minDelayMs = this.getMinLoginResponseMs();

        if (elapsedMs < minDelayMs) {
            await new Promise((resolve) =>
                setTimeout(resolve, minDelayMs - elapsedMs),
            );
        }
    }

    async validateLocalUser(loginDto: LoginDto) {
        const startTimeMs = Date.now();

        let user: UserWithRolePermissions | null = null;
        let isValidPassword = false;

        try {
            user = await this.prisma.user.findUnique({
                where: { email: loginDto.email },
                include: {
                    role: { include: { permissions: true } },
                },
            });

            const hashToCompare = user?.password ?? DUMMY_PASSWORD_HASH;
            isValidPassword = await bcrypt.compare(
                loginDto.password,
                hashToCompare,
            );
        } finally {
            await this.applyMinimumLoginDelay(startTimeMs);
        }

        if (!user || !isValidPassword) {
            throw new HttpException(
                'Invalid credentials',
                HttpStatus.FORBIDDEN,
            );
        }

        return user;
    }

    async login(user: UserWithRolePermissions) {

        await this.auditLogService.log({
            actorId: user.id,
            actorName: user.name,
            action: AUDIT_ACTIONS.LOGGED_IN,
            itemType: 'AUTH',
            itemId: user.id,
            itemLabel: user.email,
        });

        return this.sendAccessToken(new UserResponseDto(user));
    }

    async getUserById(userId: string) {
        const id = Number(userId);

        const user = await this.prisma.user.findUnique({
            where: {
                id,
            },
            include: {
                role: { include: { permissions: true } },
                client: true,
            },
        });

        if (!user) {
            throw new HttpException('Not Found', 400);
        }

        const userResponse = new GetMeResponseDto(user);

        return userResponse;
    }

    async changePassword(userId: number, changePasswordDto: ChangePasswordDto) {
        if (
            changePasswordDto.newPassword !==
            changePasswordDto.confirmNewPassword
        ) {
            throw new HttpException(
                'Not similar passwords',
                HttpStatus.BAD_REQUEST,
            );
        }

        const newPassword = await bcrypt.hash(
            changePasswordDto.newPassword,
            10,
        );

        let getUser = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { client: true },
        });

        let user;
        if (getUser?.client) {
            user = await this.prisma.user.update({
                where: {
                    id: userId,
                },
                data: {
                    password: newPassword,
                    isFirstLogin: false,

                    client: {
                        update: {
                            invitationStatus: 'ACTIVE',
                        },
                    },
                },
                include: {
                    role: { include: { permissions: true } },
                },
            });
        } else {
            user = await this.prisma.user.update({
                where: {
                    id: userId,
                },
                data: {
                    password: newPassword,
                    isFirstLogin: false,
                },
                include: {
                    role: { include: { permissions: true } },
                },
            });
        }

        return this.sendAccessToken(new UserResponseDto(user));
    } // Get the isFirstLogin from the Client by User Id

    getFirstLoginFromUserByUserId = async (userId: number) => {
        const user = await this.prisma.user.findFirst({
            where: {
                id: userId,
            },
        });

        if (!user) {
            return undefined;
        }

        return user.isFirstLogin;
    };

    private saveRefreshToken = async (userId: number, refreshToken: string) => {
        try {
            const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

            await this.prisma.user.update({
                where: { id: userId },
                data: { refreshToken: hashedRefreshToken },
            });
        } catch (error: any) {
            throw new InternalServerErrorException(
                "Couldn't save the refresh token: " + error.message,
            );
        }
    };

    sendAccessToken = async (user: UserResponseDto) => {
        // Get First Login if the user is Client.
        try {
            user.isFirstLogin = await this.getFirstLoginFromUserByUserId(
                user.id,
            ); // Refresh Token generation /

            const refreshToken = await this.jwtService.signAsync(
                { userId: user.id },
                { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' },
            );

            await this.saveRefreshToken(user.id, refreshToken);

            return new AuthResponseDto({
                refreshToken,
                accessToken: await this.jwtService.signAsync(
                    {
                        userId: user.id,
                        role: user.role,
                        permissions: user.permissions,
                    },
                    {
                        secret: process.env.JWT_TOKEN_SECRET,
                        expiresIn: '60m',
                    },
                ),
                role: user.role,
                permissions: user.permissions,
                isFirstLogin: user.isFirstLogin,
            });
        } catch (error: any) {
            throw new InternalServerErrorException(
                "Couldn't generate the access token: " + error.message,
            );
        }
    }; // test

    async refreshTokens(refreshToken: string) {
        try {
            const payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: process.env.JWT_REFRESH_SECRET,
            });

            const user = await this.prisma.user.findUnique({
                where: { id: payload.userId },
                include: {
                    role: { include: { permissions: true } },
                },
            });

            if (!user || !user.refreshToken) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            const isMatch = await bcrypt.compare(
                refreshToken,
                user.refreshToken,
            );

            if (!isMatch) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            return this.sendAccessToken(new UserResponseDto(user));
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    async logout(userId: number) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid user');
        }

        await this.prisma.user.update({
            where: { id: userId },
            data: {
                refreshToken: null,
            },
        });

        await this.auditLogService.log({
            actorId: user.id,
            actorName: user.name,
            action: AUDIT_ACTIONS.LOGGED_OUT,
            itemType: 'AUTH',
            itemId: user.id,
            itemLabel: user.email,
        });
    }
    resetPasswordRequest = async (
        changePasswordDto: ResetPasswordRequestDto,
    ) => {
        try {
            const user = await this.prisma.user.findUnique({
                where: {
                    email: changePasswordDto.email,
                },
                include: {
                    client: true,
                },
            }); //Check if the client is oriented or not.

            if (user?.client && user?.isFirstLogin === true) {
                console.log('Throwing');
                throw new BadRequestException(
                    'The Client Account is not oriented yet.',
                );
            }

            const resetToken = await this.jwtService.signAsync(
                {
                    userId: user?.id,
                },
                {
                    secret: process.env.JWT_RESET_SECRET,
                    expiresIn: '60m',
                },
            );

            this.mailer
                .sendResetPasswordRequest(changePasswordDto.email, resetToken)
                .catch((err) => {
                    console.log('Email failed to send: ', err);
                });

            return;
        } catch (error) {
            throw error;
        }
    };

    resetPassword = async (resetPasswordDto: ResetPasswordDto) => {
        const payload = await this.jwtService.verifyAsync(
            resetPasswordDto.resetToken,
            {
                secret: process.env.JWT_RESET_SECRET,
            },
        );

        if (
            resetPasswordDto.newPassword !== resetPasswordDto.confirmNewPassword
        ) {
            throw new HttpException(
                'Not similar passwords',
                HttpStatus.BAD_REQUEST,
            );
        }

        const newPassword = await bcrypt.hash(resetPasswordDto.newPassword, 10);

        await this.prisma.user.update({
            where: {
                id: payload.userId,
            },
            data: {
                password: newPassword,
            },
        });

        return;
    };
}
