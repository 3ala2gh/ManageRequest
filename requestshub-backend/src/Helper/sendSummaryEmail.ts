import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAiService } from '../open-ai/open-ai.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class SendSummaryEmailHelper {
    constructor(
        private readonly prisma: PrismaService,
        private readonly openAiService: OpenAiService,
        private readonly mailService: MailService,
    ) {}

    async sendCompletedRequestSummaryEmail(requestId: number) {
        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            include: {
                status: { select: { id: true, name: true } },
                pages: { select: { pageName: true } },
                user: { select: { name: true } },
                history: {
                    include: {
                        fromStatus: { select: { name: true } },
                        toStatus: { select: { name: true } },
                        changedByUser: { select: { name: true } },
                    },
                    orderBy: { createdAt: 'asc' },
                },
                client: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        if (!request || !request.client.user.email) {
            return;
        }

        const doneHistoryEntry = [...request.history]
            .reverse()
            .find((item) => item.toStatus?.name?.toLowerCase() === 'done');

        const completedAtIso =
            doneHistoryEntry?.createdAt.toISOString() ??
            request.updatedAt.toISOString();

        const completionSummary =
            await this.openAiService.summarizeRequestCompletion({
                requestId: request.id,
                requestTitle: request.requestTitle,
                requestType: request.requestType,
                requestPriority: request.priority,
                requestStatus: request.status.name,
                projectName: request.client.projectName,
                createdAtIso: request.createdAt.toISOString(),
                completedAtIso,
                clientName: request.client.user.name,
                assignedUserName: request.user?.name ?? null,
                pages: request.pages.map((page) => page.pageName),
                moreInformation: request.moreInformation,
                timeline: request.history.map((item) => ({
                    fromStatus: item.fromStatus?.name ?? 'Unknown',
                    toStatus: item.toStatus?.name ?? 'Unknown',
                    changedAtIso: item.createdAt.toISOString(),
                    changedByName: item.changedByUser?.name ?? 'Unknown',
                })),
            });

        const requestCode = `${request.requestTitle} - ${request.id}`;
        const pdfBuffer = await this.openAiService.buildSummaryPdf({
            requestCode,
            clientName: request.client.user.name,
            summary: completionSummary,
        });

        await this.mailService.sendRequestCompletionSummaryEmail({
            to: request.client.user.email,
            clientName: request.client.user.name,
            requestCode,
            requestTitle: request.requestTitle,
            pdfBuffer,
        });
    }
}
