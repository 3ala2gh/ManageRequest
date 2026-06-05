export function formatAuditTimestamp(dateValue: string): string {
    return new Date(dateValue).toLocaleString([], {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        month: 'numeric',
        day: 'numeric',
        year: 'numeric',
    });
}
