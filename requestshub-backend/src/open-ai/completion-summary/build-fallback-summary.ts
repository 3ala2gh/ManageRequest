import { RequestCompletionSummaryInput } from './completion-summary.types';
import { formatSummaryDate } from './format-summary-date';

export function buildFallbackSummary(
    input: RequestCompletionSummaryInput,
    timezone: string,
) {
    const timelineLines = input.timeline.length
        ? input.timeline
              .map(
                  (item) =>
                      `- ${formatSummaryDate(item.changedAtIso, timezone)}: ${item.fromStatus} -> ${item.toStatus} (by ${item.changedByName})`,
              )
              .join('\n\n')
        : '- No status transitions were recorded.';

    return [
        `Request ${input.projectName}-${input.requestId} has been completed.`,
        `Title: ${input.requestTitle}. Type: ${input.requestType}. Priority: ${input.requestPriority}.`,
        `Assigned User: ${input.assignedUserName ?? 'Not assigned'}.`,
        `Created At: ${formatSummaryDate(input.createdAtIso, timezone)}. Completed At: ${formatSummaryDate(input.completedAtIso, timezone)}.`,
        `Status Timeline:`,
        timelineLines,
    ].join('\n\n');
}
