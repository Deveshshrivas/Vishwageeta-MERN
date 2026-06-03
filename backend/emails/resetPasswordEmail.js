/**
 * Password reset link email template
 * @param {string} name
 * @param {string} resetUrl
 */
module.exports = function resetPasswordEmail(name, resetUrl) {
  const year = new Date().getFullYear();

  return {
    subject: "Password Reset Request — Vishwa Geeta Pratishthan",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Password Reset</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#222;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="520" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border:1px solid #ddd;border-radius:6px;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="padding:24px 36px;border-bottom:1px solid #eee;">
              <p style="margin:0;font-size:16px;font-weight:700;color:#111;">Vishwa Geeta Pratishthan</p>
              <p style="margin:4px 0 0;font-size:13px;color:#666;">Password Reset Request</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 36px;">
              <p style="margin:0 0 16px;font-size:14px;line-height:1.7;">Hello <strong>${name}</strong>,</p>
              <p style="margin:0 0 24px;font-size:14px;color:#444;line-height:1.7;">
                We received a request to reset the password for your account.
                Click the button below to set a new password. This link expires in <strong>15 minutes</strong>.
              </p>

              <!-- CTA -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:0 0 24px;">
                    <a href="${resetUrl}"
                      style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 36px;border-radius:4px;font-size:14px;font-weight:700;">
                      Reset My Password
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Fallback -->
              <p style="margin:0 0 6px;font-size:12px;color:#888;">If the button doesn't work, copy and paste this link:</p>
              <p style="margin:0 0 24px;font-size:12px;color:#444;word-break:break-all;">${resetUrl}</p>

              <p style="margin:0;font-size:13px;color:#555;">If you did not request a password reset, please ignore this email. Your password will remain unchanged.</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:16px 36px;border-top:1px solid #eee;background:#fafafa;">
              <p style="margin:0;font-size:12px;color:#999;">© ${year} Vishwa Geeta Pratishthan. This is an automated message, please do not reply.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  };
};
