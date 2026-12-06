import nodemailer from "nodemailer";

/**
 * ⚡ GENERATE PREMIUM NEXSTREAM TRANSPORTER MATRIX HTML
 * ईमेल क्लाइंट्स (Gmail/Outlook) के स्पेसिफिकेशन्स के अनुसार पूरी तरह से कम्पैटिबल टेबल लेआउट
 */
const generateOTPEmailHTML = (otp) => {
  return `
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>NexStream Node Authorization</title>
  <style type="text/css">
    /* Reset styles for cross-client compliance */
    body, table, td, p, a { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Plus Jakarta Sans', Arial, sans-serif; }
    body { width: 100% !important; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; margin: 0; padding: 0; background-color: #030712; }
    table { border-collapse: collapse !important; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    
    /* Hover micro-interactions */
    .btn-link:hover { text-decoration: underline !important; color: #818cf8 !important; }
  </style>
</head>
<body style="margin: 0; padding: 40px 0; background-color: #030712;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed;">
    <tr>
      <td align="center" style="background-color: #030712;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; border-radius: 24px; overflow: hidden; background-color: #0f172a; border: 1px solid #1e293b; box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
          
          <tr>
            <td align="center" style="padding: 40px 20px; background-color: #1e1b4b; background: linear-gradient(135deg, #1e1b4b 0%, #311042 100%); border-bottom: 2px solid #4f46e5;">
              <h1 style="margin: 0; font-size: 26px; font-weight: 900; color: #ffffff; letter-spacing: -0.5px; text-transform: uppercase;">
                📡 NexStream Platforms
              </h1>
              <p style="margin: 10px 0 0 0; font-size: 14px; color: #c7d2fe; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; opacity: 0.8;">
                Security Authentication Node
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 50px 40px; background-color: #0f172a;">
              <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #cbd5e1; font-weight: 400;">
                Hello Streamer,
              </p>
              <p style="margin: 0 0 32px 0; font-size: 15px; line-height: 1.6; color: #94a3b8;">
                We detected an authentication sequence requesting access to your platform instance container. Use the secure One-Time Password (OTP) verification layer below to provision your target session node.
              </p>

              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 30px 0; background-color: #1e293b; border: 2px dashed #4f46e5; border-radius: 16px;">
                <tr>
                  <td align="center" style="padding: 32px 20px;">
                    <div style="font-size: 12px; color: #a5b4fc; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 12px;">
                      Verification Token Security String
                    </div>
                    <div style="font-size: 42px; font-weight: 900; color: #6366f1; letter-spacing: 10px; font-family: 'Courier New', Courier, monospace; margin: 10px 0;">
                      ${otp}
                    </div>
                    <p style="margin: 16px 0 0 0; font-size: 13px; color: #f59e0b; font-weight: 700; background-color: rgba(245,158,11,0.1); padding: 6px 16px; border-radius: 30px; display: inline-block;">
                      ⏱️ Node Lifecycle Lease: 5 Minutes
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin: 32px 0 0 0; font-size: 14px; line-height: 1.6; color: #94a3b8; text-align: center;">
                If this transaction wasn't authorized by your terminal config, please isolate your parameters immediately or terminate connection logs with our operations core.
              </p>

              <table border="0" cellpadding="0" cellspacing="0" width="100__%" style="margin-top: 40px; background-color: #2d1d10; border-left: 4px solid #f59e0b; border-radius: 6px;">
                <tr>
                  <td style="padding: 16px; text-align: left;">
                    <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #fef3c7;">
                      <strong>⚠️ Security Firewall Protocol:</strong> Never expose this secure cluster string to external agents. NexStream engineers will never solicit your authorization tokens via peripheral networks.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding: 40px 32px; background-color: #0b0f19; border-top: 1px solid #1e293b;">
              <p style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: #94a3b8;">NexStream Content Engine Ecosystem</p>
              <p style="margin: 0 0 24px 0; font-size: 12px; line-height: 1.5; color: #64748b;">Distributed Stream Delivery Arrays Beyond Boundaries</p>
              
              <table border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td><a href="#" class="btn-link" style="color: #6366f1; text-decoration: none; font-size: 12px; font-weight: 700; margin: 0 10px;">Operations Hub</a></td>
                  <td style="color: #334155;">•</td>
                  <td><a href="#" class="btn-link" style="color: #6366f1; text-decoration: none; font-size: 12px; font-weight: 700; margin: 0 10px;">Security Core</a></td>
                  <td style="color: #334155;">•</td>
                  <td><a href="#" class="btn-link" style="color: #6366f1; text-decoration: none; font-size: 12px; font-weight: 700; margin: 0 10px;">Privacy Manifest</a></td>
                </tr>
              </table>
              
              <p style="margin: 24px 0 0 0; font-size: 11px; color: #475569; letter-spacing: 0.5px;">
                © 2026 NexStream Platforms Core Inc. All transmission vectors active.
              </p>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
};

/**
 * 🚀 CENTRALIZED MAIL DELIVERY PIPELINE SYSTEM
 * 'otp' पैरामीटर पास करने पर यह आटोमेटिकली प्रीमियम NexStream HTML लोड कर देगा।
 */
export const sendEmail = async ({ to, subject, html, text, otp }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn(
        "⚠️ NexStream Notification Mailer: Credentials not configured."
      );
      return false;
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // ⚡ अगर आर्ग्यूमेंट्स में 'otp' पास हुआ है, तो ऑटो-जनरेटेड प्रीमियम टेम्पलेट इन्जेक्ट करें
    const emailBodyHTML = otp ? generateOTPEmailHTML(otp) : html;
    const plainTextFallback =
      typeof text === "string" && text.trim()
        ? text
        : otp
          ? `Your NexStream verification code token is: ${otp}. Valid for 5 minutes.`
          : "NexStream Platform Notification Alert Vector.";

    const mailOptions = {
      from: `"NexStream Platforms" <${process.env.EMAIL_USER}>`,
      to,
      subject: subject || "NexStream Security Verification Node",
      text: plainTextFallback, // ⚡ Safe Text Fallback for slow nodes fux
      html: emailBodyHTML,
    };

    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    console.error(
      "❌ NexStream SMTP Mail Delivery Engine Failed:",
      error.message
    );
    return false;
  }
};
