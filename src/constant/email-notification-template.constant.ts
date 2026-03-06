export const TEMPLATES = {
    OTP: {
        template_code: "OTP_TEMPLATE",
        subject: "Your OTP Code",
        template: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>OTP Verification</title>
</head>

<body style="font-family: Arial, sans-serif; background:#ffffff; padding:20px; color:#333333;">

<table width="100%" cellpadding="0" cellspacing="0" style="max-width:700px; margin:auto; border:1px solid #dddddd; padding:20px;">

    <!-- HEADER -->
    <tr>
        <td style="text-align:center; padding-bottom:20px; border-bottom:2px solid #0ea5e9;">
            <h2 style="margin:0; color:#0ea5e9; font-size:24px;">
                {{CompanyName}}
            </h2>
        </td>
    </tr>

    <!-- BODY -->
    <tr>
        <td style="padding-top:20px;">

            <p style="font-size:16px; margin:0 0 15px;">
                Dear {{name}},
            </p>

            <p style="font-size:14px; margin:0 0 20px;">
                Your One-Time Password (OTP) for verification is:
            </p>

            <!-- OTP BOX -->
            <div style="text-align:center; margin:25px 0;">
                <span style="
                    display:inline-block;
                    background:#0ea5e9;
                    color:#ffffff;
                    font-size:28px;
                    font-weight:bold;
                    letter-spacing:5px;
                    padding:15px 30px;
                    border-radius:8px;">
                    {{otp}}
                </span>
            </div>

            <p style="font-size:14px; margin:0 0 20px; text-align:center;">
                This OTP is valid for <strong>{{minutes}} minutes</strong>.
            </p>

            <p style="font-size:14px; margin:20px 0;">
                If you did not request this OTP, please ignore this email.
            </p>

            <p style="font-size:14px; margin-bottom:25px;">
                Thank you,<br>
                <strong>{{CompanyName}}</strong>
            </p>

        </td>
    </tr>

    <!-- FOOTER -->
    <tr>
        <td style="text-align:center; padding-top:30px; border-top:1px solid #dddddd;">
            <p style="font-size:12px; color:#777777; margin:5px 0;">
                This email was sent by <strong>{{CompanyName}}</strong>
            </p>
            <p style="font-size:11px; color:#999999; margin:5px 0;">
                © 2026 {{CompanyName}}. All rights reserved.
            </p>
        </td>
    </tr>

</table>

</body>
</html>
`,
    },

  USER_INVITATION: {
    template_code: "USER_INVITATION_TEMPLATE",
    subject: "User Invitation Link",
    template: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>You're Invited</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8;padding:40px 0;">
    <tr>
      <td align="center">
        
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;padding:30px;">
          
          <!-- Header -->
          <tr>
            <td align="center" style="padding-bottom:20px;">
              <h2 style="margin:0;color:#2c3e50;">User Invitation 🎉</h2>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="color:#555555;font-size:15px;line-height:22px;">
              <p>Hello Dear <strong>: {{ name }}</strong>,</p>
              <p>your invited mail is <strong>: {{ email }}</strong>,</p>
              <p>
                You have been invited to join : <strong>{{ client_name }}</strong>.
              </p>

              <p>
                Click the button below to accept the invitation and complete your registration.
              </p>

              <!-- Button -->
              <p style="text-align:center;margin:30px 0;">
                <a href="{{ invite_link }}" 
                   style="background-color:#4CAF50;
                          color:#ffffff;
                          padding:12px 25px;
                          text-decoration:none;
                          border-radius:5px;
                          display:inline-block;
                          font-weight:bold;">
                  Accept Invitation
                </a>
              </p>

              <p>
                This link will expire on <strong>{{ expires_at }}</strong>.
              </p>

              <p>
                If you did not expect this invitation, you can safely ignore this email.
              </p>

              <p style="margin-top:30px;">
                Regards,<br/>
                <strong>{{ client_name }} Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top:30px;font-size:12px;color:#999999;text-align:center;">
              © {{ year }} {{ client_name }}. All rights reserved.
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>`,
  }
};