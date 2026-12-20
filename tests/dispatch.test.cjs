const assert = require('node:assert/strict');
const { test } = require('node:test');
const dispatch = require('../api/dispatch');
let requestId = 0;

const makeRequest = (overrides = {}) => ({
  method: 'POST',
  headers: {
    origin: 'https://vaibhav-jain.me',
    'content-type': 'application/json',
    'x-forwarded-for': `test-${requestId += 1}`,
    ...overrides.headers
  },
  body: {
    type: 'contact',
    payload: {
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Hello',
      message: 'Test message',
      website: '',
      ...overrides.payload
    },
    ...overrides.body
  },
  socket: { remoteAddress: '127.0.0.1' },
  ...overrides
});

const makeResponse = () => ({
  headers: {},
  setHeader(name, value) {
    this.headers[name] = value;
  },
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
  end() {
    this.ended = true;
    return this;
  }
});

test('dispatches validated contact details without the honeypot field', async (t) => {
  const previousFetch = global.fetch;
  const previousToken = process.env.GITHUB_DISPATCH_TOKEN;
  const requests = [];
  process.env.GITHUB_DISPATCH_TOKEN = 'test-token';
  global.fetch = async (url, options) => {
    requests.push({ url, options });
    return { status: 204 };
  };
  t.after(() => {
    global.fetch = previousFetch;
    if (previousToken === undefined) {
      delete process.env.GITHUB_DISPATCH_TOKEN;
    } else {
      process.env.GITHUB_DISPATCH_TOKEN = previousToken;
    }
  });

  const response = makeResponse();
  await dispatch(makeRequest(), response);

  assert.equal(response.statusCode, 202);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].options.headers.Authorization, 'Bearer test-token');
  const event = JSON.parse(requests[0].options.body);
  assert.equal(event.event_type, 'portfolio-contact-message');
  assert.equal(event.client_payload.email, 'test@example.com');
  assert.equal('website' in event.client_payload, false);
});

test('routes newsletter signups to the subscriber event', async (t) => {
  const previousFetch = global.fetch;
  const previousToken = process.env.GITHUB_DISPATCH_TOKEN;
  let event;
  process.env.GITHUB_DISPATCH_TOKEN = 'test-token';
  global.fetch = async (url, options) => {
    event = JSON.parse(options.body);
    return { status: 204 };
  };
  t.after(() => {
    global.fetch = previousFetch;
    if (previousToken === undefined) {
      delete process.env.GITHUB_DISPATCH_TOKEN;
    } else {
      process.env.GITHUB_DISPATCH_TOKEN = previousToken;
    }
  });

  const response = makeResponse();
  await dispatch(makeRequest({
    body: {
      type: 'subscriber',
      payload: { email: 'subscriber@example.com', website: '' }
    }
  }), response);

  assert.equal(response.statusCode, 202);
  assert.equal(event.event_type, 'portfolio-newsletter-subscriber');
  assert.deepEqual(event.client_payload.email, 'subscriber@example.com');
});

test('rejects disallowed origins and filled honeypots', async (t) => {
  const previousFetch = global.fetch;
  let fetchCalled = false;
  global.fetch = async () => {
    fetchCalled = true;
    return { status: 204 };
  };
  t.after(() => {
    global.fetch = previousFetch;
  });

  const blockedOrigin = makeResponse();
  await dispatch(makeRequest({
    headers: { origin: 'https://attacker.example' }
  }), blockedOrigin);
  assert.equal(blockedOrigin.statusCode, 403);

  const filledHoneypot = makeResponse();
  await dispatch(makeRequest({ payload: { website: 'bot.example' } }), filledHoneypot);
  assert.equal(filledHoneypot.statusCode, 400);
  assert.equal(fetchCalled, false);
});
