declare const process: { env: Record<string, string | undefined> } | undefined;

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
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const DEFAULT_ALLOWED_HOST_SUFFIXES = ['.vercel.app'];
const DEFAULT_ALLOWED_HOSTS = new Set([
  'ascendancysolutions.vercel.app',
  'ascendancy-solutions.app',
  'www.ascendancy-solutions.app',
  'localhost',
  '127.0.0.1',
]);

// Fallback in-memory sliding window when Upstash Redis is not configured
const memoryRateLimits = new Map<string, number[]>();

export function resetRateLimitStore() {
  memoryRateLimits.clear();
}

function getEnv(name: string): string | undefined {
  return typeof process !== 'undefined' ? process.env[name] : undefined;
}

function getHeader(
  headers: Record<string, string | string[] | undefined> | undefined,
  name: string
): string {
  if (!headers) return '';
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0] ?? '';
  return direct ?? '';
}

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

function isOriginAllowed(originHeader: string): boolean {
  if (!originHeader) return true; // Same-origin/curl without Origin header

  let hostname = '';
  try {
    hostname = new URL(originHeader).hostname.toLowerCase();
  } catch {
    return false;
  }

  const customOrigins = getEnv('ALLOWED_ORIGINS');
  if (customOrigins) {
    const allowed = customOrigins
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return allowed.some((entry) => {
      if (entry.startsWith('http://') || entry.startsWith('https://')) {
        return originHeader.toLowerCase().startsWith(entry);
      }
      return hostname === entry;
    });
  }

  if (DEFAULT_ALLOWED_HOSTS.has(hostname)) return true;
  return DEFAULT_ALLOWED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
}

function getClientIp(headers: Record<string, string | string[] | undefined> | undefined): string {
  const forwardedFor = getHeader(headers, 'x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim() || 'unknown';
  }
  const realIp = getHeader(headers, 'x-real-ip');
  return realIp.trim() || 'unknown';
}

async function isRateLimited(ip: string): Promise<boolean> {
  const redisUrl = getEnv('UPSTASH_REDIS_REST_URL');
  const redisToken = getEnv('UPSTASH_REDIS_REST_TOKEN');

  if (redisUrl && redisToken) {
    try {
      const key = `ratelimit:contact:${ip}`;
      const res = await fetch(`${redisUrl.replace(/\/$/, '')}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', key],
          ['EXPIRE', key, Math.ceil(RATE_LIMIT_WINDOW_MS / 1000), 'NX'],
        ]),
      });

      if (res.ok) {
        const payload = (await res.json()) as Array<{ result?: number }>;
        const count = payload?.[0]?.result;
        if (typeof count === 'number') {
          return count > RATE_LIMIT_MAX_REQUESTS;
        }
      }
    } catch (err) {
      console.error('Upstash rate-limit check failed, falling back to memory:', err);
    }
  }

  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (memoryRateLimits.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    memoryRateLimits.set(ip, recent);
    return true;
  }

  recent.push(now);
  memoryRateLimits.set(ip, recent);
  return false;
}

async function notifyAlertWebhook(summary: string) {
  const webhookUrl = getEnv('ALERT_WEBHOOK_URL');
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: summary,
        content: summary,
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (err) {
    console.error('Failed to send alert webhook:', err);
  }
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const origin = getHeader(req.headers, 'origin');
  if (!isOriginAllowed(origin)) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }

  const clientIp = getClientIp(req.headers);
  if (await isRateLimited(clientIp)) {
    res.setHeader('Retry-After', String(Math.ceil(RATE_LIMIT_WINDOW_MS / 1000)));
    return res.status(429).json({
      error: 'Too many requests. Please wait a minute and try again.',
    });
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

  const apiKey = getEnv('RESEND_API_KEY');
  if (!apiKey) {
    return res.status(503).json({
      error: 'Email delivery service is not configured yet.',
      code: 'NOT_CONFIGURED',
    });
  }

  const toEmail = getEnv('CONTACT_TO_EMAIL') || 'hiramkaromo139@gmail.com';
  const fromEmail = getEnv('CONTACT_FROM_EMAIL') || 'Portfolio Contact <onboarding@resend.dev>';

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
      await notifyAlertWebhook(
        `[Portfolio Alert] /api/contact failed with Resend status ${resendResponse.status}`
      );
      return res.status(502).json({ error: 'Failed to send message via email provider.' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact handler error:', err);
    await notifyAlertWebhook('[Portfolio Alert] /api/contact threw an unexpected error.');
    return res.status(500).json({ error: 'Unexpected error while sending message.' });
  }
}
