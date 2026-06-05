import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationService {
    constructor(private prisma: PrismaService) {}

    async getMyNotifications(userId: number) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                teams: { select: { id: true } },
            },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        const teamIds = user.teams.map((team) => team.id);

        return this.prisma.notification.findMany({
            where: {
                userId,
                teamId: { in: teamIds },
            },
            orderBy: { createdAt: 'desc' },
            take: 100,
            select: {
                id: true,
                title: true,
                message: true,
                isRead: true,
                createdAt: true,
                requestId: true,
                teamId: true,
                changedByUserId: true,
            },
        });
    }

    async markMyNotificationsAsRead(
        userId: number,
        notificationIds?: number[],
    ) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                teams: { select: { id: true } },
            },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        const teamIds = user.teams.map((team) => team.id);
        const ids =
            notificationIds?.filter((id) => Number.isInteger(id) && id > 0) ??
            [];

        const where: Prisma.NotificationWhereInput = {
            userId,
            isRead: false,
            teamId: { in: teamIds },
            ...(ids.length > 0 && { id: { in: ids } }),
        };

        const result = await this.prisma.notification.updateMany({
            where,
            data: {
                isRead: true,
            },
        });

        return { updatedCount: result.count };
    }
}
