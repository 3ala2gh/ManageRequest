export const dailyActivitySummaryTemplate = (params: {
    adminName: string;
    reportDateLabel: string;
}) => `
  <div style="font-family: Arial, sans-serif; line-height:1.6;">
    <h2 style="margin:0 0 12px;">Daily User Activity Summary</h2>
    <p>Hi <strong>${params.adminName}</strong>,</p>
    <p>Your requested daily activity summary for <strong>${params.reportDateLabel}</strong> is attached as a PDF report.</p>
    <p>The report includes active/inactive users, activity totals, and visual charts for status changes, notes, and assignments.</p>
  </div>
`;

export const aiDailyActivityFallbackTemplate = (reportDate: string) => `
  <div style="font-family: Arial, sans-serif; line-height:1.6;">
    <h2 style="margin:0 0 12px;">Daily User Activity Summary</h2>
    <p>Please find attached the AI-generated daily summary report for <strong>${reportDate}</strong>.</p>
    <p>The report includes user performance, request status workload, and trend changes compared with yesterday.</p>
  </div>
`;
