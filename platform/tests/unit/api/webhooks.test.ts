/* Subscription hooks (lib/server/webhooks.ts): the signature a receiver checks, the signing secret (made once, kept
   encrypted, rotated by an admin), queueing inside the caller's transaction, and delivery: headers, timeout, no
   redirects, the endpoint checked again at sending, and retries on a non-2xx. fetch is stood in for. */
import { createHmac } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { and, eq, like } from 'drizzle-orm';
import * as s from '@/db/schema';
import { db } from '@/lib/server/db';
import { openPayload } from '@/lib/server/payload';
import { saveSetting } from '@/lib/server/settings';
import type { Viewer } from '@/lib/server/viewer';
import {
  WEBHOOK_JOB,
  WEBHOOK_JOBS,
  deliverEvent,
  emitEvent,
  getSigningSecret,
  isPrivateAddress,
  publicEndpoint,
  rotateSigningSecret,
  signPayload,
  verifySignature,
  type WebhookEvent,
} from '@/lib/server/webhooks';
import { hasDb } from '../support/db';

// delivery resolves the endpoint's host before sending: the test hosts resolve to a public address unless a test
// says otherwise
const dnsAnswer = vi.hoisted(() => ({ address: '93.184.216.34' }));
vi.mock('node:dns/promises', () => ({
  lookup: async () => [{ address: dnsAnswer.address, family: 4 }],
}));
import { closeDb, makeUser } from '../reports/fixtures';

describe('webhook signatures', () => {
  const secret = 'whsec_test_secret';
  const body = JSON.stringify({ id: 'evt_x', type: 'brand.created', data: { brandId: 'b1' } });

  it('signs HMAC-SHA256 over "<timestamp>.<body>", as any receiver can recompute', async () => {
    const sig = await signPayload(secret, 1765100000, body);
    const expected = createHmac('sha256', secret)
      .update('1765100000.' + body)
      .digest('hex');
    expect(sig).toBe('v1=' + expected);
  });

  it('verifies a good signature and refuses a changed body, another secret, an old timestamp or a missing header', async () => {
    const now = 1765100000;
    const signature = await signPayload(secret, now, body);
    const h = { signature, timestamp: String(now) };
    expect(await verifySignature(secret, h, body, { now })).toBe(true);
    expect(await verifySignature(secret, h, body.replace('b1', 'b2'), { now })).toBe(false);
    expect(await verifySignature('whsec_other', h, body, { now })).toBe(false);
    expect(await verifySignature(secret, h, body, { now: now + 301 })).toBe(false);
    expect(await verifySignature(secret, { signature: null, timestamp: String(now) }, body, { now })).toBe(false);
    expect(await verifySignature(secret, { signature, timestamp: 'soon' }, body, { now })).toBe(false);
    // the timestamp is part of what's signed: moving it breaks the signature
    expect(await verifySignature(secret, { signature, timestamp: String(now + 1) }, body, { now })).toBe(false);
  });

  it('only sends to https on a public host name and the standard port', () => {
    expect(publicEndpoint('https://billing.example.com/hooks/aic')?.hostname).toBe('billing.example.com');
    expect(publicEndpoint('https://billing.example.com:443/x')).not.toBeNull();
    for (const bad of [
      'http://billing.example.com/x',
      'https://127.0.0.1/x',
      'https://[::1]/x',
      'https://10.0.0.5/x',
      'https://localhost/x',
      'https://intranet/x',
      'https://billing.internal/x',
      'https://box.local/x',
      'https://billing.example.com:8443/x',
      'https://user:pw@billing.example.com/x',
      'ftp://billing.example.com/x',
      'not a url',
    ])
      expect(publicEndpoint(bad), bad).toBeNull();
  });
});

describe.skipIf(!hasDb)('webhook delivery', () => {
  let admin: Viewer;
  const setEndpoint = (endpointUrl: string) =>
    db().transaction((tx) => saveSetting(tx, 'subscriptions', { endpointUrl }, { userId: admin.userId }));

  beforeAll(async () => {
    admin = await makeUser('admin');
  });
  afterAll(async () => {
    await setEndpoint('');
    vi.unstubAllGlobals();
    await closeDb();
  });

  it('makes the signing secret once, stores it encrypted, and rotates it on an admin’s word', async () => {
    const first = await getSigningSecret();
    expect(first).toMatch(/^whsec_[A-Za-z0-9_-]{40,}$/);
    expect(await getSigningSecret()).toBe(first);
    const [row] = await db().select().from(s.platformSettings).where(eq(s.platformSettings.key, 'subscriptions'));
    expect(row.valueEnc).toMatch(/^v1\./);
    expect(row.valueEnc).not.toContain(first);
    const next = await rotateSigningSecret(admin);
    expect(next).not.toBe(first);
    expect(await getSigningSecret()).toBe(next);
    const [audit] = await db()
      .select({ after: s.auditLog.after })
      .from(s.auditLog)
      .where(and(eq(s.auditLog.action, 'settings.subscriptions_secret'), eq(s.auditLog.actorUserId, admin.userId)));
    expect(JSON.stringify(audit.after)).not.toContain(next);
  });

  it('queues nothing when no endpoint is set, and a sealed event with its own id inside the transaction when one is', async () => {
    await setEndpoint('');
    expect(await db().transaction((tx) => emitEvent(tx, 'brand.created', { brandId: 'b' }))).toBeNull();

    await setEndpoint('https://billing.example.com/hooks/aic');
    // a rolled-back change sends nothing
    await expect(
      db().transaction(async (tx) => {
        await emitEvent(tx, 'brand.archived', { brandId: 'rolled-back' });
        throw new Error('the change failed');
      }),
    ).rejects.toThrow('the change failed');
    const id = await db().transaction((tx) =>
      emitEvent(tx, 'statement.locked', { statementIds: ['s1'], month: '2026-11' }),
    );
    expect(id).toMatch(/^evt_/);
    const rows = await db()
      .select({ payload: s.jobs.payload, maxAttempts: s.jobs.maxAttempts, dedupeKey: s.jobs.dedupeKey })
      .from(s.jobs)
      .where(and(eq(s.jobs.kind, WEBHOOK_JOB), like(s.jobs.dedupeKey, 'webhook:%')));
    expect(rows).toHaveLength(1);
    expect(rows[0].dedupeKey).toBe('webhook:' + id);
    expect(rows[0].maxAttempts).toBe(8);
    expect(Object.keys(rows[0].payload as object)).toEqual(['sealed']);
    const event = await openPayload<WebhookEvent>(rows[0].payload as Record<string, unknown>);
    expect(event).toMatchObject({ id, type: 'statement.locked', data: { month: '2026-11' } });
  });

  it('refuses to send when the endpoint resolves to a private address', async () => {
    await setEndpoint('https://billing.example.com/hooks/aic');
    const fetchMock = vi.fn(async () => new Response('ok', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    dnsAnswer.address = '169.254.169.254';
    const event: WebhookEvent = {
      id: 'evt_privateprivateprivat',
      type: 'brand.created',
      createdAt: '2026-12-07T08:00:00.000Z',
      data: {},
    };
    try {
      await expect(deliverEvent(event)).rejects.toThrow(/private address/);
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      dnsAnswer.address = '93.184.216.34';
    }
  });

  it('POSTs the event signed, with a 10 s timeout and no redirects, and the receiver can verify it', async () => {
    await setEndpoint('https://billing.example.com/hooks/aic');
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response('ok', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const event: WebhookEvent = {
      id: 'evt_abcdefghijklmnopqrstu',
      type: 'brand.created',
      createdAt: '2026-12-07T08:00:00.000Z',
      data: { brandId: 'b1', name: 'Haverly' },
    };
    await WEBHOOK_JOBS[WEBHOOK_JOB](
      { sealed: (await (await import('@/lib/server/payload')).sealPayload(event)).sealed },
      { jobId: 1 },
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://billing.example.com/hooks/aic');
    expect(init.method).toBe('POST');
    expect(init.redirect).toBe('error');
    expect(init.signal).toBeInstanceOf(AbortSignal);
    const headers = init.headers as Record<string, string>;
    expect(headers['X-AIC-Event']).toBe('brand.created');
    expect(headers['X-AIC-Event-Id']).toBe(event.id);
    expect(JSON.parse(init.body as string)).toEqual(event);
    const ok = await verifySignature(
      await getSigningSecret(),
      { signature: headers['X-AIC-Signature'], timestamp: headers['X-AIC-Timestamp'] },
      init.body as string,
    );
    expect(ok).toBe(true);
  });

  it('throws on a non-2xx answer so the queue retries, and re-checks the endpoint at sending', async () => {
    const event: WebhookEvent = {
      id: 'evt_zzzzzzzzzzzzzzzzzzzzz',
      type: 'statement.paid',
      createdAt: '2026-12-07T08:00:00.000Z',
      data: {},
    };
    await setEndpoint('https://billing.example.com/hooks/aic');
    const failing = vi.fn(async () => new Response('nope', { status: 503 }));
    await expect(deliverEvent(event, { fetch: failing as unknown as typeof fetch })).rejects.toThrow('answered 503');

    // a value saved some other way that isn't public https is never called
    await db()
      .update(s.platformSettings)
      .set({ value: { endpointUrl: 'https://169.254.169.254/latest/meta-data' } })
      .where(eq(s.platformSettings.key, 'subscriptions'));
    const never = vi.fn(async () => new Response('ok'));
    await expect(deliverEvent(event, { fetch: never as unknown as typeof fetch })).rejects.toThrow(
      'not a public https URL',
    );
    expect(never).not.toHaveBeenCalled();

    // the endpoint removed since: the event is dropped quietly
    await setEndpoint('');
    await deliverEvent(event, { fetch: never as unknown as typeof fetch });
    expect(never).not.toHaveBeenCalled();
  });
});

describe('isPrivateAddress', () => {
  it('refuses private, loopback, link-local and metadata addresses', () => {
    for (const ip of [
      '10.1.2.3',
      '127.0.0.1',
      '169.254.169.254',
      '172.20.0.1',
      '192.168.1.9',
      '100.64.0.1',
      '0.0.0.0',
      '::1',
      'fd00::1',
      'fe80::1',
      '::ffff:10.0.0.1',
    ])
      expect(isPrivateAddress(ip), ip).toBe(true);
  });
  it('allows public addresses', () => {
    for (const ip of ['93.184.216.34', '8.8.8.8', '172.32.0.1', '2606:4700::1111'])
      expect(isPrivateAddress(ip), ip).toBe(false);
  });
});
