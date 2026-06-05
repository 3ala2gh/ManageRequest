import {
    Body,
    Controller,
    Get,
    Post,
    UseGuards,
    Req,
    Res,
    UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { ResetPasswordRequestDto } from './dto/ResetPasswordRequest.dto';
import { ResetPasswordDto } from './dto/ResetPassword.dto';
import { type Response, type Request } from 'express';
import type { AuthenticatedRequest } from './types/authenticated-request.type';
import { LocalAuthGuard } from './local-auth.guard';
import { Throttle } from '@nestjs/throttler';
import { LoginDto } from './dto/userLogin.dto';
import { Prisma } from '../generated/prisma/client';

const REFRESH_COOKIE_PATH = '/api/auth/refresh';

type UserWithRolePermissions = Prisma.UserGetPayload<{
    include: { role: { include: { permissions: true } } };
}>;

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @UseGuards(LocalAuthGuard)
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    @Post('/login')
    async login(
        @Body() _loginDto: LoginDto,
        @Req() req: Request & { user: UserWithRolePermissions },
        @Res({ passthrough: true }) res: Response,
    ) {
        const tokens = await this.authService.login(req.user);

        res.cookie('refresh_token', tokens.refreshToken, {
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: REFRESH_COOKIE_PATH,
        });

        return {
            accessToken: tokens.accessToken,
            role: tokens.role,
            permissions: tokens.permissions,
            isFirstLogin: tokens.isFirstLogin,
        };
    }

    @UseGuards(AuthGuard)
    @Get('/getme')
    async getMe(@Req() request) {
        return this.authService.getUserById(request.payload.userId);
    }

    @UseGuards(AuthGuard)
    @Post('change-pass')
    async changePassword(
        @Req() request,
        @Body() changePasswordDto: ChangePasswordDto,
    ) {
        return this.authService.changePassword(
            request.payload.userId,
            changePasswordDto,
        );
    }

    @Throttle({ default: { limit: 3, ttl: 10 * 60_000 } })
    @Post('request-reset-password')
    async resetPasswordRequest(
        @Body() changePasswordDto: ResetPasswordRequestDto,
    ) {
        return this.authService.resetPasswordRequest(changePasswordDto);
    }

    @Throttle({ default: { limit: 5, ttl: 10 * 60_000 } })
    @Post('reset-password')
    async checkResetToken(@Body() resetPasswordDto: ResetPasswordDto) {
        return this.authService.resetPassword(resetPasswordDto);
    }

    @Throttle({ default: { limit: 10, ttl: 60_000 } })
    @Post('refresh')
    async refresh(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const refreshToken = req.cookies?.refresh_token;

        if (!refreshToken) {
            throw new UnauthorizedException('No refresh token');
        }

        const tokens = await this.authService.refreshTokens(refreshToken);

        res.cookie('refresh_token', tokens?.refreshToken, {
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: REFRESH_COOKIE_PATH,
        });

        return {
            accessToken: tokens?.accessToken,
            role: tokens?.role,
            permissions: tokens?.permissions,
            isFirstLogin: tokens?.isFirstLogin,
        };
    }

    @UseGuards(AuthGuard)
    @Post('logout')
    async logout(
        @Req() request: AuthenticatedRequest,
        @Res({ passthrough: true }) res: Response,
    ) {
        await this.authService.logout(request.payload?.userId as number);

        res.clearCookie('refresh_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: REFRESH_COOKIE_PATH,
        });

        return { message: 'Logged out successfully' };
    }
}
