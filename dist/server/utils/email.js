"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = sendEmail;
exports.renderEmailLayout = renderEmailLayout;
const resend_1 = require("resend");
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const EMAIL_FROM = process.env.EMAIL_FROM || 'HireNexa <notifications@hirenexa.com>';
const resend = RESEND_API_KEY ? new resend_1.Resend(RESEND_API_KEY) : null;
async function sendEmail(opts) {
    if (!resend) {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('RESEND_API_KEY is not configured in production');
        }
        const devId = `dev_mail_${Date.now()}`;
        console.log(`[EMAIL:DEV] To=${Array.isArray(opts.to) ? opts.to.join(',') : opts.to} | Subject="${opts.subject}" | Id=${devId}`);
        return { id: devId, provider: 'dev-log' };
    }
    const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: opts.to,
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
        replyTo: opts.replyTo,
    });
    if (error) {
        throw new Error(error.message || 'Failed to send email via Resend');
    }
    return {
        id: (data === null || data === void 0 ? void 0 : data.id) || `resend_${Date.now()}`,
        provider: 'resend',
    };
}
function renderEmailLayout(title, bodyHtml, footerNote) {
    return `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f7f5f0; padding:32px 16px; color:#18181b;">
    <div style="max-width:580px; margin:0 auto; background:#ffffff; border:1px solid #e4e4e7; border-radius:12px; overflow:hidden;">
      <div style="padding:20px 28px; border-bottom:1px solid #f4f4f5; background:#faf9f6;">
        <span style="font-size:16px; font-weight:600; letter-spacing:-0.01em; color:#18181b;">HireNexa</span>
      </div>
      <div style="padding:28px;">
        <h2 style="margin:0 0 16px; font-size:20px; font-weight:600; color:#18181b;">${title}</h2>
        <div style="font-size:15px; line-height:1.6; color:#3f3f46;">
          ${bodyHtml}
        </div>
      </div>
      <div style="padding:16px 28px; border-top:1px solid #f4f4f5; background:#faf9f6; font-size:12px; color:#71717a;">
        ${footerNote || 'Sent via HireNexa Recruiting Platform'}
      </div>
    </div>
  </div>`;
}
