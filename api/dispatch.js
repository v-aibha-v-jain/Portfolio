const GITHUB_DISPATCH_URL = 'https://api.github.com/repos/v-aibha-v-jain/Portfolio/dispatches';
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const requestCounts = new Map();

const allowedOrigins = new Set([
  'https://vaibhav-jain.me',
  'https://www.vaibhav-jain.me',
  'https://vaibhav-jain-portfolio.vercel.app'
]);

if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.add('http://localhost:3000');
}

const rateLimitExceeded = (ip) => {
  const now = Date.now();
  const request = requestCounts.get(ip);

  if (requestCounts.size >= 1000) {
    for (const [address, entry] of requestCounts) {
      if (now - entry.startedAt >= RATE_LIMIT_WINDOW_MS) {
        requestCounts.delete(address);
      }
    }
  }

  if (!request && requestCounts.size >= 1000) {
    return true;
  }

  if (!request || now - request.startedAt >= RATE_LIMIT_WINDOW_MS) {
    requestCounts.set(ip, { startedAt: now, count: 1 });
    return false;
  }

  request.count += 1;
  return request.count > RATE_LIMIT_MAX_REQUESTS;
};

const readText = (value, maxLength) => {
  if (typeof value !== 'string') {
    return null;
  }

  const text = value.trim();
  return text && text.length <= maxLength ? text : null;
};

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

module.exports = async (req, res) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    return origin && allowedOrigins.has(origin)
      ? res.status(204).end()
      : res.status(403).json({ error: 'Origin not allowed.' });
  }

  if (!origin || !allowedOrigins.has(origin)) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!req.headers['content-type']?.includes('application/json')) {
    return res.status(415).json({ error: 'JSON requests are required.' });
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  const ip = typeof forwardedFor === 'string'
    ? forwardedFor.split(',')[0].trim()
    : req.socket.remoteAddress || 'unknown';

  if (rateLimitExceeded(ip)) {
    return res.status(429).json({ error: 'Too many requests. Try again later.' });
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Invalid request.' });
  }

  if (Buffer.byteLength(JSON.stringify(body), 'utf8') > 8192) {
    return res.status(413).json({ error: 'Request is too large.' });
  }

  const payload = body.payload;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return res.status(400).json({ error: 'Invalid request payload.' });
  }

  if (typeof payload.website !== 'string' || payload.website.trim()) {
    return res.status(400).json({ error: 'Invalid request.' });
  }

  let eventType;
  let clientPayload;

  if (body.type === 'contact') {
    const name = readText(payload.name, 120);
    const email = readText(payload.email, 254);
    const subject = readText(payload.subject, 200);
    const message = readText(payload.message, 2000);

    if (!name || !email || !isEmail(email) || !subject || !message) {
      return res.status(400).json({ error: 'Please provide valid contact details.' });
    }

    eventType = 'portfolio-contact-message';
    clientPayload = { name, email, subject, message };
  } else if (body.type === 'subscriber') {
    const email = readText(payload.email, 254);
    if (!email || !isEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    eventType = 'portfolio-newsletter-subscriber';
    clientPayload = { email };
  } else {
    return res.status(400).json({ error: 'Unknown notification type.' });
  }

  if (!process.env.GITHUB_DISPATCH_TOKEN) {
    console.error('GitHub dispatch token is not configured.');
    return res.status(500).json({ error: 'Notification service is not configured.' });
  }

  try {
    const response = await fetch(GITHUB_DISPATCH_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${process.env.GITHUB_DISPATCH_TOKEN}`,
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      body: JSON.stringify({
        event_type: eventType,
        client_payload: {
          ...clientPayload,
          submittedAt: new Date().toISOString()
        }
      })
    });

    if (response.status !== 204) {
      console.error('GitHub repository dispatch failed.', { status: response.status });
      return res.status(502).json({ error: 'Could not queue the notification.' });
    }
  } catch (error) {
    console.error('GitHub repository dispatch request failed.', { name: error.name });
    return res.status(502).json({ error: 'Could not queue the notification.' });
  }

  return res.status(202).json({ accepted: true });
};
