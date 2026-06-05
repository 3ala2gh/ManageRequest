export const resetPasswordTemplate = (link: string) => `

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f4f7; padding: 40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
          
          <tr>
            <td style="background-color: #111827; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px;">Reset Your Password</h1>
            </td>
          </tr>

          <tr>
            <td style="padding: 32px; color: #374151; font-size: 16px; line-height: 1.6;">
              <p style="margin-top: 0;">Hello,</p>

              <p>
                We received a request to reset your password. Click the button below to choose a new password.
              </p>

              <p style="text-align: center; margin: 32px 0;">
                <a
                  href="${link}"
                  style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 24px; border-radius: 6px; font-weight: bold;"
                >
                  Reset Password
                </a>
              </p>

              <p>
                If the button does not work, copy and paste this link into your browser:
              </p>

              <p style="word-break: break-all; color: #2563eb;">
                ${link}
              </p>

              <p>
                This link will expire in 1 hour.
              </p>

              <p>
                If you did not request a password reset, you can safely ignore this email.
              </p>

              <p style="margin-bottom: 0;">
                Thanks,<br />
                Requests Hub
              </p>
            </td>
          </tr>

          <tr>
            <td style="background-color: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #6b7280;">
              © ${new Date().getFullYear()} Requests Hub. All rights reserved.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
`;
