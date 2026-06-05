import { RequestCompletionSummaryInput } from './completion-summary.types';
import { formatSummaryDate } from './format-summary-date';

export function buildSummaryPrompts(
    input: RequestCompletionSummaryInput,
    timezone: string,
) {
    const promptData = {
        ...input,
        createdAt: formatSummaryDate(input.createdAtIso, timezone),
        completedAt: formatSummaryDate(input.completedAtIso, timezone),
        timeline: input.timeline.map((item) => ({
            fromStatus: item.fromStatus,
            toStatus: item.toStatus,
            changedAt: formatSummaryDate(item.changedAtIso, timezone),
            changedByName: item.changedByName,
        })),
        timezone,
    };

    const systemPrompt =
        'You are writing formal client delivery summaries for completed service requests. Keep facts precise and timeline explicit with dates.';

    const userPrompt = `Create a concise completion summary for the client.

Rules:
- 170 to 260 words.
- Plain text only.
- Include sections with labels: Request, Assignment, Timeline, Completion, Notes.
- Timeline must list each status change in chronological order.
- Use the provided formatted dates exactly as given in Data.timeline[].changedAt. Do not recalculate or convert timezone.
- Do not invent details. Use only given data.

Data:
${JSON.stringify(promptData, null, 2)}`;

    return { systemPrompt, userPrompt };
}
