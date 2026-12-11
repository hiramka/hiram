interface ContactPayload {
  name?: unknown;
  email?: unknown;
  projectType?: unknown;
  message?: unknown;
  website?: unknown;
}

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let body: ContactPayload = {};
  if (typeof req.body === 'string') {
    try {
      body = JSON.parse(req.body) as ContactPayload;
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  } else if (req.body && typeof req.body === 'object') {
    body = req.body as ContactPayload;
  }

  // Honeypot field: silently succeed for automated bots without sending email.
  if (sanitizeString(body.website, 100)) {
    return res.status(200).json({ ok: true });
  }

  const name = sanitizeString(body.name, 120);
  const email = sanitizeString(body.email, 200);
  const projectType = sanitizeString(body.projectType, 100) || 'General Inquiry';
  const message = sanitizeString(body.message, 4000);

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'Email delivery service is not configured yet.',
      code: 'NOT_CONFIGURED',
    });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL || 'hiramkaromo139@gmail.com';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Portfolio] ${projectType} — ${name}`,
        text: [
          `New portfolio inquiry from ${name} (${email})`,
          `Category: ${projectType}`,
          '',
          message,
        ].join('\n'),
        html: `
          <div style="font-family: system-ui, sans-serif; line-height: 1.6; color: #0f172a;">
            <h2 style="margin: 0 0 12px;">New Portfolio Inquiry</h2>
            <p style="margin: 4px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p style="margin: 4px 0;"><strong>Category:</strong> ${escapeHtml(projectType)}</p>
            <hr style="margin: 16px 0; border: 0; border-top: 1px solid #cbd5e1;" />
            <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
          </div>
        `,
      }),
    });

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text();
      console.error('Resend API error:', resendResponse.status, errorText);
      return res.status(502).json({ error: 'Failed to send message via email provider.' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact handler error:', err);
    return res.status(500).json({ error: 'Unexpected error while sending message.' });
  }
}
