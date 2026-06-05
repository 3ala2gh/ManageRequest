import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { AuditLogFilterDto } from './dto/audit-log-filter.dto';
import PDFDocument from 'pdfkit';
import { MailService } from '../mail/mail.service';
import { AUDIT_ACTIONS } from './audit-actions.constants';
import { OpenAiService } from '../open-ai/open-ai.service';

@Injectable()
export class AuditLogService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly mailService: MailService,
        private readonly openAiService: OpenAiService,
    ) {}

    async create(createAuditLogDto: CreateAuditLogDto) {
        return this.prisma.auditLog.create({
            data: createAuditLogDto,
        });
    }

    async log(createAuditLogDto: CreateAuditLogDto) {
        if (!createAuditLogDto.actorName && createAuditLogDto.actorId) {
            const actor = await this.prisma.user.findUnique({
                where: { id: createAuditLogDto.actorId },
                select: { name: true },
            });

            createAuditLogDto.actorName = actor?.name ?? undefined;
        }

        return this.create(createAuditLogDto);
    }

    async findAll(filters: AuditLogFilterDto) {
        const search = filters.search?.trim();
        const searchNumber =
            search && /^\d+$/.test(search) ? Number(search) : undefined;

        const where: Prisma.AuditLogWhereInput = {
            ...(filters.actorId ? { actorId: filters.actorId } : {}),
            ...(filters.action
                ? { action: { equals: filters.action, mode: 'insensitive' } }
                : {}),
            ...(filters.itemType
                ? {
                      itemType: {
                          equals: filters.itemType,
                          mode: 'insensitive',
                      },
                  }
                : {}),
            ...(typeof filters.itemId === 'number' ? { itemId: filters.itemId } : {}),
            ...((filters.from || filters.to)
                ? {
                      createdAt: {
                          ...(filters.from ? { gte: new Date(filters.from) } : {}),
                          ...(filters.to ? { lte: new Date(filters.to) } : {}),
                      },
                  }
                : {}),
            ...(search
                ? {
                      OR: [
                          {
                              actorName: {
                                  contains: search,
                                  mode: Prisma.QueryMode.insensitive,
                              },
                          },
                          {
                              action: {
                                  contains: search,
                                  mode: Prisma.QueryMode.insensitive,
                              },
                          },
                          {
                              itemType: {
                                  contains: search,
                                  mode: Prisma.QueryMode.insensitive,
                              },
                          },
                          {
                              itemLabel: {
                                  contains: search,
                                  mode: Prisma.QueryMode.insensitive,
                              },
                          },
                          ...(typeof searchNumber === 'number'
                              ? [{ id: searchNumber }, { itemId: searchNumber }]
                              : []),
                      ],
                  }
                : {}),
        };

        const skip = (filters.page - 1) * filters.pageSize;

        const [total, data] = await Promise.all([
            this.prisma.auditLog.count({ where }),
            this.prisma.auditLog.findMany({
                where,
                skip,
                take: filters.pageSize,
                orderBy: { createdAt: filters.sortDirection },
            }),
        ]);

        return {
            data,
            total,
            page: filters.page,
            pageSize: filters.pageSize,
        };
    }

    async findOne(id: number) {
        return this.prisma.auditLog.findUnique({
            where: { id },
        });
    }

    private getTodayRange() {
        const now = new Date();
        const start = new Date(now);
        start.setHours(0, 0, 0, 0);
        const end = new Date(now);
        end.setHours(23, 59, 59, 999);
        return { now, start, end };
    }

    private getRelativeDayRange(daysOffset: number) {
        const base = new Date();
        base.setDate(base.getDate() + daysOffset);
        const start = new Date(base);
        start.setHours(0, 0, 0, 0);
        const end = new Date(base);
        end.setHours(23, 59, 59, 999);
        return { start, end };
    }

    private async buildDailyActivityPdf(params: {
        reportDateLabel: string;
        start: Date;
        end: Date;
        aiSummary: string;
        users: Array<{
            id: number;
            name: string;
            email?: string | null;
            roleName?: string | null;
            statusChanges: number;
            notesAdded: number;
            assignments: number;
            total: number;
            toDoCount: number;
            inProgressCount: number;
            completedCount: number;
            yesterdayTotal: number;
            delta: number;
        }>;
        totals: {
            statusChanges: number;
            notesAdded: number;
            assignments: number;
            total: number;
        };
        teams: Array<{
            teamName: string;
            totalActions: number;
            activeUsers: number;
            members: number;
        }>;
    }) {
        const { reportDateLabel, start, end, users, totals, aiSummary, teams } =
            params;

        return new Promise<Buffer>((resolve, reject) => {
            const doc = new PDFDocument({
                size: 'A4',
                margin: 40,
                info: {
                    Title: `Daily Activity Summary - ${reportDateLabel}`,
                    Author: 'REQ HUB',
                },
            });

            const chunks: Buffer[] = [];
            doc.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', (error) =>
                reject(
                    new InternalServerErrorException(
                        `PDF generation failed: ${error.message}`,
                    ),
                ),
            );

            const inactiveUsers = users.filter((u) => u.total === 0);

            const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
            const left = doc.page.margins.left;

            // Header banner
            doc.roundedRect(left, 38, pageWidth, 78, 12).fill('#0f172a');
            doc.fillColor('#ffffff').fontSize(22).text('Daily Team Activity Report', left + 18, 56);
            doc.fontSize(10).fillColor('#cbd5e1').text(`Date: ${reportDateLabel}`, left + 18, 86);
            doc.text(
                `Window: ${start.toLocaleString('en-GB')} - ${end.toLocaleString('en-GB')}`,
                left + 140,
                86,
            );
            doc.y = 132;

            // AI summary box (dynamic height to avoid text overflow)
            const summaryTop = doc.y;
            const summaryBodyWidth = pageWidth - 24;
            const summaryBodyFontSize = 9;
            const summaryBodyLineGap = 1;
            const summaryTitleHeight = 16;
            const summaryPaddingTop = 10;
            const summaryPaddingBottom = 10;
            doc.fontSize(summaryBodyFontSize);
            const summaryTextHeight = doc.heightOfString(aiSummary, {
                width: summaryBodyWidth,
                lineGap: summaryBodyLineGap,
            });
            const summaryBoxHeight =
                summaryPaddingTop +
                summaryTitleHeight +
                6 +
                summaryTextHeight +
                summaryPaddingBottom;

            doc.roundedRect(left, summaryTop, pageWidth, summaryBoxHeight, 10).fillAndStroke('#f8fafc', '#e2e8f0');
            doc.fillColor('#0f172a').fontSize(11).text('AI Daily Summary', left + 12, summaryTop + 10);
            doc.fillColor('#334155').fontSize(summaryBodyFontSize).text(aiSummary, left + 12, summaryTop + 28, {
                width: summaryBodyWidth,
                lineGap: summaryBodyLineGap,
            });

            // KPI row
            const kpiY = summaryTop + summaryBoxHeight + 16;
            const kpiH = 56;
            const kpiGap = 10;
            const kpiW = (pageWidth - kpiGap * 3) / 4;
            const kpis = [
                { label: 'Total Actions', value: totals.total, tone: '#1d4ed8' },
                { label: 'Status Updates', value: totals.statusChanges, tone: '#0f766e' },
                { label: 'Notes Added', value: totals.notesAdded, tone: '#7c3aed' },
                { label: 'Assigned Today', value: totals.assignments, tone: '#b45309' },
            ];

            kpis.forEach((kpi, idx) => {
                const x = left + idx * (kpiW + kpiGap);
                doc.roundedRect(x, kpiY, kpiW, kpiH, 10).fillAndStroke('#ffffff', '#e2e8f0');
                doc.fillColor('#64748b').fontSize(8).text(kpi.label, x + 10, kpiY + 10);
                doc.fillColor(kpi.tone).fontSize(18).text(String(kpi.value), x + 10, kpiY + 24);
            });

            doc.y = kpiY + kpiH + 16;

            // Team comparison
            doc.fillColor('#0f172a').fontSize(13).text('Team Comparison', left, doc.y);
            doc.moveDown(0.3);
            if (teams.length === 0) {
                doc.fillColor('#64748b').fontSize(9).text('No team activity data available.', left, doc.y);
            } else {
                const maxTeamActions = Math.max(
                    ...teams.map((t) => t.totalActions),
                    1,
                );
                teams
                    .sort((a, b) => b.totalActions - a.totalActions)
                    .forEach((team) => {
                        const rowY = doc.y;
                        const barX = left + 330;
                        const barW = pageWidth - 350;
                        const fillW = Math.max(
                            2,
                            (team.totalActions / maxTeamActions) * barW,
                        );
                        doc.fillColor('#0f172a')
                            .fontSize(9)
                            .text(
                                `${team.teamName}  |  Actions ${team.totalActions}  |  Active ${team.activeUsers}/${team.members}`,
                                left,
                                rowY,
                                { width: 320 },
                            );
                        doc.roundedRect(barX, rowY + 2, barW, 10, 4).fill(
                            '#e2e8f0',
                        );
                        doc.roundedRect(barX, rowY + 2, fillW, 10, 4).fill(
                            '#0ea5e9',
                        );
                        doc.y = rowY + 16;
                    });
            }

            doc.moveDown(0.5);
            doc.fillColor('#0f172a').fontSize(13).text('Team Members Activity Cards', left, doc.y);
            doc.moveDown(0.3);

            if (users.length === 0) {
                doc.fillColor('#64748b').fontSize(9).text('No users found.');
            } else {
                const cardGap = 12;
                const cardW = (pageWidth - cardGap) / 2;
                const cardH = 132;
                let cardY = doc.y;
                let cardX = left;
                const sortedUsers = [...users].sort((a, b) =>
                    a.name.localeCompare(b.name),
                );

                sortedUsers.forEach((user, index) => {
                    if (cardY + cardH > doc.page.height - doc.page.margins.bottom - 20) {
                        doc.addPage();
                        cardY = doc.page.margins.top;
                        cardX = left;
                    }

                    const initials = user.name
                        .split(' ')
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() ?? '')
                        .join('');

                    doc.roundedRect(cardX, cardY, cardW, cardH, 10).fillAndStroke('#ffffff', '#dbe2ea');

                    doc.roundedRect(cardX + 10, cardY + 10, 30, 30, 8).fill('#dbeafe');
                    doc.fillColor('#1d4ed8').fontSize(11).text(initials || 'U', cardX + 18, cardY + 20);

                    doc.fillColor('#111827').fontSize(12).text(user.name, cardX + 48, cardY + 14, { width: cardW - 58 });
                    doc.fillColor('#64748b').fontSize(8).text((user.roleName || 'TEAM MEMBER').toUpperCase(), cardX + 48, cardY + 30, { width: cardW - 58 });
                    doc.fillColor('#475569').fontSize(8).text(user.email || 'No email', cardX + 10, cardY + 48, { width: cardW - 20 });

                    const boxY = cardY + 66;
                    const boxW = (cardW - 28) / 3;
                    const activityLabel =
                        user.total > 0 ? 'ACTIVE TODAY' : 'NO ACTIVITY';
                    const activityColor =
                        user.total > 0 ? '#15803d' : '#b91c1c';

                    const statBoxes = [
                        { title: 'MOVED', value: user.statusChanges, color: '#1d4ed8' },
                        { title: 'NOTES', value: user.notesAdded, color: '#b45309' },
                        { title: 'ASSIGNED', value: user.assignments, color: '#7c3aed' },
                    ];

                    statBoxes.forEach((box, i) => {
                        const x = cardX + 10 + i * (boxW + 4);
                        doc.roundedRect(x, boxY, boxW, 36, 8).fill('#f8fafc');
                        doc.fillColor(box.color).fontSize(8).text(box.title, x + 6, boxY + 8);
                        doc.fillColor('#0f172a').fontSize(12).text(String(box.value), x + 6, boxY + 20);
                    });

                    doc.fillColor('#334155').fontSize(8).text(`Total activity: ${user.total}`, cardX + 10, cardY + 108);
                    doc.fillColor(activityColor).fontSize(8).text(activityLabel, cardX + cardW - 90, cardY + 108, { width: 80, align: 'right' });

                    if (index % 2 === 0) {
                        cardX = left + cardW + cardGap;
                    } else {
                        cardX = left;
                        cardY += cardH + cardGap;
                    }
                });

                if (sortedUsers.length % 2 === 1) {
                    cardY += cardH + cardGap;
                }
                doc.y = cardY + 4;
            }

            doc.moveDown(0.5);
            doc.fillColor('#0f172a')
                .fontSize(12)
                .text('No Activity Today', left, doc.y);
            doc.moveDown(0.3);
            doc.fillColor('#475569').fontSize(9).text(
                inactiveUsers.length > 0
                    ? inactiveUsers.map((u) => u.name).join(', ')
                    : 'None. All tracked users performed activity today.',
                left,
                doc.y,
            );

            doc.end();
        });
    }

    async sendDailyActivitySummaryEmail(adminUserId: number) {
        const { now, start, end } = this.getTodayRange();
        const yesterday = this.getRelativeDayRange(-1);
        const reportDateLabel = now.toISOString().slice(0, 10);

        const admin = await this.prisma.user.findUnique({
            where: { id: adminUserId },
            select: { id: true, name: true, email: true },
        });

        if (!admin?.email) {
            throw new BadRequestException('Admin user email is missing');
        }

        const [
            users,
            statusChanges,
            notes,
            assignments,
            yesterdayStatusChanges,
            yesterdayNotes,
            yesterdayAssignments,
        ] = await Promise.all([
            this.prisma.user.findMany({
                where: {
                    role: {
                        roleName: {
                            notIn: ['SUPER_ADMIN', 'ADMIN'],
                        },
                        permissions: {
                            some: { name: 'VIEW_REQUEST_DASHBOARD' },
                        },
                    },
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: { select: { roleName: true } },
                    teams: { select: { name: true } },
                },
                orderBy: { name: 'asc' },
            }),
            this.prisma.requestStatusHistory.findMany({
                where: {
                    createdAt: { gte: start, lte: end },
                },
                select: { changedByUserId: true },
            }),
            this.prisma.requestNote.findMany({
                where: {
                    createdAt: { gte: start, lte: end },
                },
                select: { authorId: true },
            }),
            this.prisma.auditLog.findMany({
                where: {
                    action: AUDIT_ACTIONS.ASSIGN_USER_TO_REQUEST,
                    createdAt: { gte: start, lte: end },
                    actorId: { not: null },
                },
                select: { actorId: true },
            }),
            this.prisma.requestStatusHistory.findMany({
                where: {
                    createdAt: { gte: yesterday.start, lte: yesterday.end },
                },
                select: { changedByUserId: true },
            }),
            this.prisma.requestNote.findMany({
                where: {
                    createdAt: { gte: yesterday.start, lte: yesterday.end },
                },
                select: { authorId: true },
            }),
            this.prisma.auditLog.findMany({
                where: {
                    action: AUDIT_ACTIONS.ASSIGN_USER_TO_REQUEST,
                    createdAt: { gte: yesterday.start, lte: yesterday.end },
                    actorId: { not: null },
                },
                select: { actorId: true },
            }),
        ]);

        const userIds = users.map((u) => u.id);
        const assignedRequests = userIds.length
            ? await this.prisma.request.findMany({
                  where: { userId: { in: userIds } },
                  select: {
                      userId: true,
                      status: { select: { name: true } },
                  },
              })
            : [];

        const byUser = new Map<
            number,
            {
                id: number;
                name: string;
                email?: string | null;
                roleName?: string | null;
                teamNames: string[];
                statusChanges: number;
                notesAdded: number;
                assignments: number;
                total: number;
                toDoCount: number;
                inProgressCount: number;
                completedCount: number;
                yesterdayTotal: number;
                delta: number;
            }
        >();

        users.forEach((u) =>
            byUser.set(u.id, {
                id: u.id,
                name: u.name,
                email: u.email ?? null,
                roleName: u.role?.roleName ?? null,
                teamNames: (u.teams ?? []).map((t) => t.name),
                statusChanges: 0,
                notesAdded: 0,
                assignments: 0,
                total: 0,
                toDoCount: 0,
                inProgressCount: 0,
                completedCount: 0,
                yesterdayTotal: 0,
                delta: 0,
            }),
        );

        statusChanges.forEach((item) => {
            const row = byUser.get(item.changedByUserId);
            if (!row) return;
            row.statusChanges += 1;
            row.total += 1;
        });

        notes.forEach((item) => {
            const row = byUser.get(item.authorId);
            if (!row) return;
            row.notesAdded += 1;
            row.total += 1;
        });

        assignments.forEach((item) => {
            if (!item.actorId) return;
            const row = byUser.get(item.actorId);
            if (!row) return;
            row.assignments += 1;
            row.total += 1;
        });

        yesterdayStatusChanges.forEach((item) => {
            const row = byUser.get(item.changedByUserId);
            if (!row) return;
            row.yesterdayTotal += 1;
        });

        yesterdayNotes.forEach((item) => {
            const row = byUser.get(item.authorId);
            if (!row) return;
            row.yesterdayTotal += 1;
        });

        yesterdayAssignments.forEach((item) => {
            if (!item.actorId) return;
            const row = byUser.get(item.actorId);
            if (!row) return;
            row.yesterdayTotal += 1;
        });

        assignedRequests.forEach((request) => {
            if (!request.userId) return;
            const row = byUser.get(request.userId);
            if (!row) return;
            const status = request.status.name.trim().toLowerCase();
            if (status === 'to do' || status === 'todo') {
                row.toDoCount += 1;
            } else if (status === 'done' || status === 'completed') {
                row.completedCount += 1;
            } else {
                row.inProgressCount += 1;
            }
        });

        const summaryRows = [...byUser.values()].map((u) => ({
            ...u,
            delta: u.total - u.yesterdayTotal,
        }));
        const totals = {
            statusChanges: summaryRows.reduce((sum, r) => sum + r.statusChanges, 0),
            notesAdded: summaryRows.reduce((sum, r) => sum + r.notesAdded, 0),
            assignments: summaryRows.reduce((sum, r) => sum + r.assignments, 0),
            total: summaryRows.reduce((sum, r) => sum + r.total, 0),
        };

        const teamStatsMap = new Map<
            string,
            {
                teamName: string;
                totalActions: number;
                activeUsers: number;
                members: number;
            }
        >();

        summaryRows.forEach((user) => {
            const teamName = user.teamNames[0] || 'No Team';
            const current = teamStatsMap.get(teamName) ?? {
                teamName,
                totalActions: 0,
                activeUsers: 0,
                members: 0,
            };
            current.totalActions += user.total;
            current.members += 1;
            if (user.total > 0) {
                current.activeUsers += 1;
            }
            teamStatsMap.set(teamName, current);
        });
        const teamStats = [...teamStatsMap.values()];

        const aiContent =
            await this.openAiService.generateDailyActivityNarrative({
                reportDate: reportDateLabel,
                timezone: process.env.APP_TIMEZONE || 'Asia/Amman',
                totals,
                teams: teamStats,
                users: summaryRows.map((u) => ({
                    name: u.name,
                    total: u.total,
                    statusChanges: u.statusChanges,
                    notesAdded: u.notesAdded,
                    assignments: u.assignments,
                    toDoCount: u.toDoCount,
                    inProgressCount: u.inProgressCount,
                    completedCount: u.completedCount,
                    yesterdayTotal: u.yesterdayTotal,
                    delta: u.delta,
                })),
            });

        const pdfBuffer = await this.buildDailyActivityPdf({
            reportDateLabel,
            start,
            end,
            aiSummary: aiContent.reportSummary,
            users: summaryRows,
            totals,
            teams: teamStats,
        });

        await this.mailService.sendDailyActivitySummaryEmail({
            to: admin.email,
            adminName: admin.name,
            reportDateLabel,
            pdfBuffer,
            subject: aiContent.emailSubject,
            html: aiContent.emailHtml,
        });

        return {
            message: 'Daily activity summary sent successfully',
            reportDate: reportDateLabel,
            recipients: [admin.email],
            totals,
            usersWithActivity: summaryRows.filter((r) => r.total > 0).length,
            usersWithoutActivity: summaryRows.filter((r) => r.total === 0).length,
        };
    }
}
