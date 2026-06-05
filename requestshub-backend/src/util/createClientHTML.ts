export const createClientHtml = (email: string, password: string) => `
<div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
  <table align="center" width="100%" max-width="600px" style="background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
    
    <!-- Header -->
    <tr>
      <td style="background-color: #031927; padding: 20px; text-align: center;">
        <h2 style="color: #ffffff; margin: 0;">Req Hub</h2>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding: 30px;">
        <h3 style="margin-top: 0; color: #031927;">Welcome aboard 👋</h3>
        
        <p style="color: #333; line-height: 1.6;">
          Your account has been successfully created. Below are your login details:
        </p>

        <div style="background: #f1f5f9; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 5px 0;"><strong>Password:</strong> ${password}</p>
        </div>

        <p style="color: #555; line-height: 1.6;">
          For security reasons, we recommend changing your password after your first login.
        </p>

        <!-- Button -->
        <div style="text-align: center; margin: 30px 0;">
          <a href="http://localhost:5173/login"
             style="background-color: #ba1200; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Login to your account
          </a>
        </div>

        <p style="color: #999; font-size: 12px;">
          If you did not request this account, please ignore this email.
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background: #f4f6f8; text-align: center; padding: 15px; font-size: 12px; color: #888;">
        © ${new Date().getFullYear()} Req Hub. All rights reserved.
      </td>
    </tr>

  </table>
</div>
`;
