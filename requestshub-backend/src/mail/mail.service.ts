import {
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { createClientHtml } from '../util/createClientHTML';
import { resetPasswordTemplate } from '../util/resetPasswordHTML';
import {
    requestAssignedTemplate,
    requestCompletionTemplate,
    requestMentionTemplate,
    requestReminderTemplate,
} from '../util/requestEmailTemplates';
import { dailyActivitySummaryTemplate } from '../util/dailyActivityEmailTemplates';
import { PrismaService } from '../prisma/prisma.service';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
@Injectable()
export class MailService {
    constructor(private prisma: PrismaService) {}
    private transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        connectionTimeout: 600000,
        greetingTimeout: 600000,
        socketTimeout: 600000,
    });

    async sendClientAccount(email: string, password: string) {
        console.log(process.env.EMAIL_USER);

        await this.transporter.sendMail({
            from: `"REQ HUB" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Your Account Has Been Created',
            html: createClientHtml(email, password),
        });
    }

    async sendResetPasswordRequest(email: string, resetToken: string) {
        await this.transporter.sendMail({
            from: `"REQ HUB" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Reset Password Request',
            html: resetPasswordTemplate(
                `http://localhost:5173/reset-password?resetToken=${encodeURIComponent(resetToken)}`,
            ),
        });
    }

    private generateTemporaryPassword(length: number): string {
        // Generate a random temporary password of the specified length
        return randomBytes(length).toString('hex').slice(0, length);
    }

    async resendRegisterEmail(email: string, length: number = 16) {
        // Implementation for resending registration email

        try {
            const password = this.generateTemporaryPassword(length); // Generate a secure temporary password
            // hash the password and update the user's password in the database here
            const hashedPassword = await bcrypt.hash(password, 10);

            const user = await this.prisma.user.findUnique({
                where: { email },
            });

            if (!user) {
                throw new NotFoundException('User not found');
            }
            // Send the email with the new temporary password
            await this.transporter.sendMail({
                from: `"REQ HUB" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: 'Your New Temporary Password',
                html: createClientHtml(email, password),
            });

            await this.prisma.user.update({
                where: { email },
                data: { password: hashedPassword },
            });

            console.log(`Temporary password sent to ${email}`);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(
                'Failed to resend temporary password',
            );
        }
    }
    async sendRequestReminderEmail(params: {
        to: string;
        requestId: number;
        requestTitle: string;
        teamName?: string | null;
        senderName?: string | null;
    }) {
        const { to, requestId, requestTitle, teamName, senderName } = params;

        await this.transporter.sendMail({
            from: `"REQ HUB" <${process.env.EMAIL_USER}>`,
            to,
            subject: `Reminder: REQ-${requestId} - ${requestTitle}`,
            html: requestReminderTemplate({
                requestId,
                requestTitle,
                teamName,
                senderName,
            }),
        });
    }

    async sendRequestAssignedEmail(params: {
        to: string;
        requestId: number;
        requestTitle: string;
        assigneeName: string;
        assignedByName: string;
        projectName: string;
    }) {
        const {
            to,
            requestId,
            requestTitle,
            assigneeName,
            assignedByName,
            projectName,
        } = params;

        await this.transporter.sendMail({
            from: `"REQ HUB" <${process.env.EMAIL_USER}>`,
            to,
            subject: `Assigned: ${projectName}-${requestId} - ${requestTitle}`,
            html: requestAssignedTemplate({
                requestId,
                requestTitle,
                assigneeName,
                assignedByName,
                projectName,
            }),
        });
    }

    async sendRequestNoteMentionEmail(params: {
        to: string;
        requestId: number;
        requestTitle: string;
        projectName?: string | null;
        mentionedUserName: string;
        mentionedByName: string;
        notePreview: string;
    }) {
        const {
            to,
            requestId,
            requestTitle,
            projectName,
            mentionedUserName,
            mentionedByName,
            notePreview,
        } = params;

        await this.transporter.sendMail({
            from: `"REQ HUB" <${process.env.EMAIL_USER}>`,
            to,
            subject: `Mentioned: ${projectName ?? 'Request'}-${requestId} - ${requestTitle}`,
            html: requestMentionTemplate({
                requestId,
                requestTitle,
                projectName,
                mentionedUserName,
                mentionedByName,
                notePreview,
            }),
        });
    }

    async sendRequestCompletionSummaryEmail(params: {
        to: string;
        clientName: string;
        requestCode: string;
        requestTitle: string;
        pdfBuffer: Buffer;
    }) {
        const { to, clientName, requestCode, requestTitle, pdfBuffer } = params;

        await this.transporter.sendMail({
            from: `"REQ HUB" <${process.env.EMAIL_USER}>`,
            to,
            subject: `Completed: ${requestCode} - ${requestTitle}`,
            html: requestCompletionTemplate({
                clientName,
                requestCode,
                requestTitle,
            }),
            attachments: [
                {
                    filename: `${requestCode}-completion-summary.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf',
                },
            ],
        });
    }

    async sendDailyActivitySummaryEmail(params: {
        to: string;
        adminName: string;
        reportDateLabel: string;
        pdfBuffer: Buffer;
        subject?: string;
        html?: string;
    }) {
        const { to, adminName, reportDateLabel, pdfBuffer, subject, html } =
            params;

        await this.transporter.sendMail({
            from: `"REQ HUB" <${process.env.EMAIL_USER}>`,
            to,
            subject: subject || `Daily Activity Summary - ${reportDateLabel}`,
            html:
                html ||
                dailyActivitySummaryTemplate({
                    adminName,
                    reportDateLabel,
                }),
            attachments: [
                {
                    filename: `daily-activity-summary-${reportDateLabel}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf',
                },
            ],
        });
    }
}
