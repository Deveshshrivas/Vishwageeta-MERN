/**
 * OTP verification email template
 * @param {string} name
 * @param {string} otp
 * @param {string} purpose  - 'register_otp' | 'password_change' | 'email_change_otp'
 */
module.exports = function otpEmail(name, otp, purpose) {
  const purposeMap = {
    register_otp: {
      text: "verify your email and create your account",
      subject: "Email Verification",
    },
    password_change: {
      text: "change your password",
      subject: "Password Change Request",
    },
    email_change_otp: {
      text: "verify your new email address",
      subject: "Email Change Request",
    },
  };

  const { text: purposeText, subject: purposeSubject } = purposeMap[purpose] ||
    { text: "verify your identity", subject: "Identity Verification" };

  const year = new Date().getFullYear();

  return {
    subject: `${purposeSubject} — Vishwa Geeta Pratishthan`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${purposeSubject}</title>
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
              <p style="margin:4px 0 0;font-size:13px;color:#666;">${purposeSubject}</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 36px;">
              <p style="margin:0 0 16px;font-size:14px;line-height:1.7;">Hello <strong>${name}</strong>,</p>
              <p style="margin:0 0 24px;font-size:14px;color:#444;line-height:1.7;">
                We received a request to <strong>${purposeText}</strong>.
                Use the OTP below to proceed. It expires in <strong>10 minutes</strong>.
              </p>

              <!-- OTP -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:0 0 28px;">
                    <p style="margin:0 0 8px;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px;">One-Time Password</p>
                    <p style="margin:0;font-size:34px;font-weight:900;letter-spacing:10px;font-family:'Courier New',monospace;color:#111;border:1px solid #ddd;display:inline-block;padding:12px 32px;border-radius:4px;background:#fafafa;">${otp}</p>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px;font-size:13px;color:#555;">If you did not request this, please ignore this email. Do not share this OTP with anyone.</p>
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
