import {
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PagesService {
    constructor(private prisma: PrismaService) {}

    async getAll() {
        try {
            return await this.prisma.pages.findMany();
        } catch (error: any) {
            throw new InternalServerErrorException(
                'Failed to retrieve pages: ' + error.message,
            );
        }
    }

    async getClientPages(userId: number) {
        const client = await this.prisma.client.findUnique({
            where: { userId },
        });

        if (!client) {
            throw new NotFoundException('Client not found');
        }

        const ClientPages = await this.prisma.clientPages.findMany({
            where: {
                clientId: client.id,
                pageName: {
                    not: '',
                },
            },
            select: { id: true, pageName: true },
            orderBy: { id: 'asc' },
        });

        return {
            pages: ClientPages.map((p) => ({ id: p.id, name: p.pageName })),
        };
    }
}
