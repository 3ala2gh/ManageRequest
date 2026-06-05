import {
    Body,
    Controller,
    Patch,
    Req,
    Request,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { ChangePasswordService } from './change-password.service';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';
import { editPasswordDto } from './dto/editPassword.dto';

@Controller('change-password')
export class ChangePasswordController {
    constructor(
        private readonly changePasswordService: ChangePasswordService,
    ) {}

    @UseGuards(AuthGuard)
    @Patch('setting')
    async changePassword(
        @Body() editPasswordDto: editPasswordDto,
        @Req() req: AuthenticatedRequest,
    ) {
        const userId = req.payload?.userId;

        if (!userId) {
            throw new UnauthorizedException('Unauthorized');
        }

        return this.changePasswordService.changePassword(
            req.payload?.userId,
            editPasswordDto,
        );
    }
}
