import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { buildFallbackSummary } from './completion-summary/build-fallback-summary';
import { buildSummaryPrompts } from './completion-summary/build-summary-prompts';
import { RequestCompletionSummaryInput } from './completion-summary/completion-summary.types';
import { buildSummaryPdf } from './pdf/build-summary-pdf';
import { aiDailyActivityFallbackTemplate } from '../util/dailyActivityEmailTemplates';

@Injectable()
export class OpenAiService {
    private readonly OpenAiKey: OpenAI | null;
    private readonly reportTimezone: string;

    constructor() {
        this.OpenAiKey = process.env.OPENAI_API_KEY
            ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
            : null;
        this.reportTimezone = process.env.APP_TIMEZONE || 'Asia/Amman';
    }

    async summarizeRequestCompletion(input: RequestCompletionSummaryInput) {
        if (!this.OpenAiKey) {
            return buildFallbackSummary(input, this.reportTimezone);
        }

        const { systemPrompt, userPrompt } = buildSummaryPrompts(
            input,
            this.reportTimezone,
        );

        try {
            const response = await this.OpenAiKey.responses.create({
                model: 'gpt-4.1-mini',
                temperature: 0.2,
                input: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
            });

            const summary =
                response.output_text?.trim() ||
                buildFallbackSummary(input, this.reportTimezone);

            return summary;
        } catch {
            return buildFallbackSummary(input, this.reportTimezone);
        }
    }

    async generateDailyActivityNarrative(input: {
        reportDate: string;
        timezone: string;
        totals: {
            statusChanges: number;
            notesAdded: number;
            assignments: number;
            total: number;
        };
        teams?: Array<{
            teamName: string;
            totalActions: number;
            activeUsers: number;
            members: number;
        }>;
        users: Array<{
            name: string;
            total: number;
            statusChanges: number;
            notesAdded: number;
            assignments: number;
            toDoCount: number;
            inProgressCount: number;
            completedCount: number;
            yesterdayTotal: number;
            delta: number;
        }>;
    }) {
        const fallback = {
            reportSummary:
                'Daily activity completed. The report highlights who was active today, who had no activity, and day-over-day changes for each team member.',
            emailSubject: `Daily Activity Summary - ${input.reportDate}`,
            emailHtml: aiDailyActivityFallbackTemplate(input.reportDate),
        };

        if (!this.OpenAiKey) {
            return fallback;
        }

        const systemPrompt =
            'You write daily operations summaries for admins. Be direct, concise, and easy to read. Use plain business language and short sentences.';
        const userPrompt = `Generate output as strict JSON with keys: reportSummary, emailSubject, emailHtml.
Rules:
- reportSummary: plain text, 70 to 120 words, no markdown.
- emailSubject: max 80 chars.
- emailHtml: valid simple HTML <div>...</div> with 2 short paragraphs, straight to the point.
- Mention assignment activity with this style: "assigned to X requests today".
- Include team comparison from Data.teams when available.
- Do not list all users by name. Mention only top contributors or exceptions.
- Focus only on: high-level daily activity, team comparison, who worked today, who had low/no activity, and day-over-day increase/decrease.
- Do not invent numbers.
- Avoid filler words and generic motivational phrases.
Data:
${JSON.stringify(input, null, 2)}`;

        try {
            const response = await this.OpenAiKey.responses.create({
                model: 'gpt-4.1-mini',
                temperature: 0.2,
                input: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
            });

            const raw = response.output_text?.trim();
            if (!raw) {
                return fallback;
            }

            const cleaned = raw
                .replace(/^```json\s*/i, '')
                .replace(/^```\s*/i, '')
                .replace(/\s*```$/i, '')
                .trim();

            const parsed = JSON.parse(cleaned) as {
                reportSummary?: string;
                emailSubject?: string;
                emailHtml?: string;
            };

            return {
                reportSummary: parsed.reportSummary?.trim() || fallback.reportSummary,
                emailSubject: parsed.emailSubject?.trim() || fallback.emailSubject,
                emailHtml: parsed.emailHtml?.trim() || fallback.emailHtml,
            };
        } catch {
            return fallback;
        }
    }

    async buildSummaryPdf(params: {
        requestCode: string;
        clientName: string;
        summary: string;
    }) {
        return buildSummaryPdf(params);
    }
}
