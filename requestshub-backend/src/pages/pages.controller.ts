import {
    Controller,
    Get,
    Req,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { PagesService } from './pages.service';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';

@Controller('pages')
export class PagesController {
    constructor(private readonly pagesService: PagesService) {}
    @UseGuards(AuthGuard)
    @Get('all-pages')
    async getAllTeams() {
        return this.pagesService.getAll();
    }

    @UseGuards(AuthGuard)
    @Get('client-pages')
    async getClientPages(@Req() req: AuthenticatedRequest) {
        const userId = req?.payload?.userId;
        if (!userId) {
            throw new UnauthorizedException('Unauthorized');
        }

        return this.pagesService.getClientPages(userId);
    }
}
