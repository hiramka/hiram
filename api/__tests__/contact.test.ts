import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import handler, { resetRateLimitStore } from '../contact';

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let jsonBody: unknown = null;

  const res = {
    setHeader(name: string, value: string) {
      headers[name.toLowerCase()] = value;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(body: unknown) {
      jsonBody = body;
    },
  };

  return {
    res,
    get statusCode() {
      return statusCode;
    },
    get jsonBody() {
      return jsonBody;
    },
    get headers() {
      return headers;
    },
  };
}

describe('/api/contact handler', () => {
  beforeEach(() => {
    resetRateLimitStore();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('rejects non-POST methods with 405', async () => {
    const mock = createMockRes();
    await handler({ method: 'GET' }, mock.res);
    expect(mock.statusCode).toBe(405);
    expect(mock.headers.allow).toBe('POST');
  });

  it('rejects disallowed origins with 403', async () => {
    const mock = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { origin: 'https://evil-phisher.example.com' },
        body: { name: 'A', email: 'a@b.com', message: 'Hi' },
      },
      mock.res
    );
    expect(mock.statusCode).toBe(403);
  });

  it('silently accepts honeypot submissions without calling Resend', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const mock = createMockRes();

    await handler(
      {
        method: 'POST',
        headers: { origin: 'https://ascendancysolutions.vercel.app' },
        body: { name: 'Bot', email: 'bot@spam.test', message: 'Buy now', website: 'http://spam.test' },
      },
      mock.res
    );

    expect(mock.statusCode).toBe(200);
    expect(mock.jsonBody).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('validates required fields and email format', async () => {
    const mock1 = createMockRes();
    await handler({ method: 'POST', body: { name: '', email: 'a@b.com', message: 'Hi' } }, mock1.res);
    expect(mock1.statusCode).toBe(400);

    const mock2 = createMockRes();
    await handler({ method: 'POST', body: { name: 'Jane', email: 'invalid-email', message: 'Hi' } }, mock2.res);
    expect(mock2.statusCode).toBe(400);
  });

  it('returns 503 when RESEND_API_KEY is missing', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    const mock = createMockRes();

    await handler(
      {
        method: 'POST',
        body: { name: 'Jane', email: 'jane@example.com', message: 'Hello!' },
      },
      mock.res
    );

    expect(mock.statusCode).toBe(503);
    expect(mock.jsonBody).toMatchObject({ code: 'NOT_CONFIGURED' });
  });

  it('sends email via Resend and notifies alert webhook on provider failure', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test_key');
    vi.stubEnv('ALERT_WEBHOOK_URL', 'https://hooks.example.com/alert');

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true }) // Resend success
      .mockResolvedValueOnce({ ok: false, status: 500, text: async () => 'boom' }) // Resend fail
      .mockResolvedValueOnce({ ok: true }); // Webhook alert

    vi.stubGlobal('fetch', fetchMock);

    const okMock = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.10' },
        body: { name: 'Jane', email: 'jane@example.com', message: 'Build app' },
      },
      okMock.res
    );
    expect(okMock.statusCode).toBe(200);

    const failMock = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.11' },
        body: { name: 'Jane', email: 'jane@example.com', message: 'Build app' },
      },
      failMock.res
    );
    expect(failMock.statusCode).toBe(502);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://hooks.example.com/alert',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('enforces 429 rate limiting after 5 requests per minute from the same IP', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    for (let i = 0; i < 5; i++) {
      const m = createMockRes();
      await handler(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '198.51.100.42' },
          body: { name: 'Jane', email: 'jane@example.com', message: 'Hi' },
        },
        m.res
      );
      expect(m.statusCode).toBe(503);
    }

    const blocked = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '198.51.100.42' },
        body: { name: 'Jane', email: 'jane@example.com', message: 'Hi' },
      },
      blocked.res
    );
    expect(blocked.statusCode).toBe(429);
    expect(blocked.headers['retry-after']).toBe('60');
  });
});
