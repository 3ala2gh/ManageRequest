export const requestReminderTemplate = (params: {
    requestId: number;
    requestTitle: string;
    teamName?: string | null;
    senderName?: string | null;
}) => `
  <div style="font-family: Arial, sans-serif; line-height:1.6;">
    <h2 style="margin:0 0 12px;">Request Reminder</h2>
    <p><strong>Request:</strong> REQ-${params.requestId} - ${params.requestTitle}</p>
    <p><strong>Team:</strong> ${params.teamName ?? '-'}</p>
    <p><strong>Sent By:</strong> ${params.senderName ?? '-'}</p>
  </div>
`;

export const requestAssignedTemplate = (params: {
    requestId: number;
    requestTitle: string;
    assigneeName: string;
    assignedByName: string;
    projectName: string;
}) => `
  <div style="margin:0; padding:24px; background:#f6f8fb; font-family:Arial, Helvetica, sans-serif; color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px; margin:0 auto; border-collapse:collapse;">
      <tr>
        <td style="padding:0 0 14px; text-align:left;">
          <div style="font-size:12px; letter-spacing:0.08em; text-transform:uppercase; font-weight:700; color:#475569;">
            REQ HUB
          </div>
        </td>
      </tr>
      <tr>
        <td style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <h2 style="margin:0 0 10px; font-size:22px; line-height:1.3; color:#111827;">
            New Request Assignment
          </h2>
          <p style="margin:0 0 18px; font-size:14px; color:#334155;">
            Hi <strong>${params.assigneeName}</strong>, you have been assigned a request.
          </p>

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse; margin:0 0 18px;">
            <tr>
              <td style="padding:10px 12px; background:#f8fafc; border:1px solid #e2e8f0; font-size:13px; color:#334155; width:34%;">
                Request ID
              </td>
              <td style="padding:10px 12px; background:#ffffff; border:1px solid #e2e8f0; font-size:13px; font-weight:700; color:#111827;">
                ${params.projectName}-${params.requestId}
              </td>
            </tr>
            <tr>
              <td style="padding:10px 12px; background:#f8fafc; border:1px solid #e2e8f0; font-size:13px; color:#334155;">
                Title
              </td>
              <td style="padding:10px 12px; background:#ffffff; border:1px solid #e2e8f0; font-size:13px; color:#111827;">
                ${params.requestTitle}
              </td>
            </tr>
            <tr>
              <td style="padding:10px 12px; background:#f8fafc; border:1px solid #e2e8f0; font-size:13px; color:#334155;">
                Assigned By
              </td>
              <td style="padding:10px 12px; background:#ffffff; border:1px solid #e2e8f0; font-size:13px; color:#111827;">
                ${params.assignedByName}
              </td>
            </tr>
          </table>

          <p style="margin:0; font-size:13px; color:#475569;">
            Please open the dashboard and review the request details.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 4px 0; font-size:11px; color:#64748b;">
          This is an automated message from REQ HUB.
        </td>
      </tr>
    </table>
  </div>
`;

export const requestMentionTemplate = (params: {
    requestId: number;
    requestTitle: string;
    projectName?: string | null;
    mentionedUserName: string;
    mentionedByName: string;
    notePreview: string;
}) => `
  <div style="font-family: Arial, sans-serif; line-height:1.6;">
    <h2 style="margin:0 0 12px;">You were mentioned in a request note</h2>
    <p>Hi <strong>${params.mentionedUserName}</strong>, <strong>${params.mentionedByName}</strong> mentioned you.</p>
    <p><strong>Request:</strong> ${params.projectName ?? 'REQ'}-${params.requestId} - ${params.requestTitle}</p>
    <p><strong>Note Preview:</strong></p>
    <blockquote style="margin:8px 0; padding:8px 12px; background:#f8fafc; border-left:4px solid #cbd5e1;">
      ${params.notePreview}
    </blockquote>
  </div>
`;

export const requestCompletionTemplate = (params: {
    clientName: string;
    requestCode: string;
    requestTitle: string;
}) => `
  <div style="font-family: Arial, sans-serif; line-height:1.6;">
    <h2 style="margin:0 0 12px;">Your request has been completed</h2>
    <p>Hi <strong>${params.clientName}</strong>,</p>
    <p>Your request <strong>${params.requestCode} - ${params.requestTitle}</strong> is now marked as <strong>Done</strong>.</p>
    <p>We attached a PDF that includes a full timeline and completion summary.</p>
  </div>
`;
