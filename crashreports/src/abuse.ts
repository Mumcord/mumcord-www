// Abuse reports: a person or a chat message reported from the Mumcord apps (spec
// Mumcord/mumcord specs/29-reporting-specification.md). A report goes only to the Mumcord team:
// it is stored here, announced in the team channel without its contents, handled on the admin
// page and deleted after the retention period. The reporter's address is never stored and no
// report content is ever logged.
import { randomInt } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { AnonymousRateLimiter } from './ratelimit.ts';
import { attr, cardUrl, type Card } from './mumbot.ts';

export const ABUSE_REASONS = ['spam', 'harassment', 'hate', 'sexual', 'violence', 'other'] as const;
export type AbuseReason = (typeof ABUSE_REASONS)[number];
export const ABUSE_STATUSES = ['open', 'in_progress', 'closed'] as const;
export type AbuseStatus = (typeof ABUSE_STATUSES)[number];
export const CLIENT_APPS = ['mumcord-mobile', 'mumcord'] as const;
export const CLIENT_PLATFORMS = ['ios', 'android', 'windows', 'macos', 'linux', 'freebsd'] as const;
export const MESSAGE_CHATS = ['channel', 'private'] as const;

export const REASON_LABELS: Record<AbuseReason, string> = {
  spam: 'Spam',
  harassment: 'Harassment',
  hate: 'Hate',
  sexual: 'Sexual content',
  violence: 'Violence or threats',
  other: 'Other',
};

export const ABUSE_MAX_BODY = 16 * 1024;
export const ABUSE_PER_MINUTE = 3;
export const ABUSE_PER_DAY = 20;
/** Longest internal note on the admin page. */
export const NOTE_MAX = 4_000;
const DAY_MS = 86_400_000;
/** Clients the limits track at once; past that new ones wait, so the memory stays bounded. */
const MAX_LIMIT_KEYS = 100_000;

/** Crockford base32 without I, L, O and U, so a number read aloud or typed cannot be mistaken. */
const ID_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const ABUSE_ID_RE = /^[0-9A-HJKMNP-TV-Z]{6}$/;

export function newAbuseId(): string {
  let id = '';
  for (let i = 0; i < 6; i++) id += ID_ALPHABET[randomInt(ID_ALPHABET.length)];
  return id;
}

export interface AbuseReportInput {
  v: 1;
  reason: AbuseReason;
  comment: string | null;
  email: string | null;
  server: { host: string; port: number; name: string | null };
  channel: string | null;
  target: { name: string; cert_hash: string | null; registered: boolean; comment: string | null };
  message: { text: string; sent_at: string; chat: (typeof MESSAGE_CHATS)[number] } | null;
  truncated: boolean;
  client: { app: (typeof CLIENT_APPS)[number]; version: string; platform: (typeof CLIENT_PLATFORMS)[number]; os_version: string | null };
}

export type AbuseValidation = { ok: true; value: AbuseReportInput } | { ok: false; errors: string[] };

// ---- validation ----

/** Control characters other than tab and line breaks: the clients strip them (FR-29.8). */
const CONTROL_MULTILINE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
/** Single-line fields allow no control characters at all. */
const CONTROL_ANY = /[\u0000-\u001f\u007f]/;
const RFC3339_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z$/;

/** Length in Unicode code points, so an emoji counts once and not as two UTF-16 units. */
const charCount = (s: string) => [...s].length;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

class Checker {
  readonly errors: string[] = [];

  unknown(obj: Obj, allowed: readonly string[], prefix: string): void {
    for (const key of Object.keys(obj)) if (!allowed.includes(key)) this.errors.push(`unknown field: ${prefix}${key}`);
  }

  /** A string field: null/missing allowed when optional; empty or blank strings are refused. */
  str(obj: Obj, key: string, name: string, o: { required: boolean; max: number; multiline?: boolean; pattern?: RegExp }): string | null {
    const v = obj[key];
    if (v === undefined || v === null) {
      if (o.required) this.errors.push(`${name} is required`);
      return null;
    }
    if (typeof v !== 'string') {
      this.errors.push(`${name} must be a string`);
      return null;
    }
    if (v.trim() === '') {
      this.errors.push(`${name} must not be empty`);
      return null;
    }
    if (charCount(v) > o.max) this.errors.push(`${name} is longer than ${o.max} characters`);
    else if ((o.multiline ? CONTROL_MULTILINE : CONTROL_ANY).test(v)) this.errors.push(`${name} has control characters`);
    else if (o.pattern && !o.pattern.test(v)) this.errors.push(`${name} has an invalid format`);
    return v;
  }

  oneOf<T extends string>(obj: Obj, key: string, name: string, values: readonly T[]): T {
    const v = obj[key];
    if (v === undefined || v === null) this.errors.push(`${name} is required`);
    else if (!(values as readonly unknown[]).includes(v)) this.errors.push(`${name} must be one of ${values.join(', ')}`);
    return v as T;
  }

  bool(obj: Obj, key: string, name: string): boolean {
    const v = obj[key];
    if (typeof v !== 'boolean') this.errors.push(`${name} must be true or false`);
    return v === true;
  }

  object(obj: Obj, key: string, name: string, required: boolean): Obj | null {
    const v = obj[key];
    if (v === undefined || v === null) {
      if (required) this.errors.push(`${name} is required`);
      return null;
    }
    if (!isObj(v)) {
      this.errors.push(`${name} must be an object`);
      return null;
    }
    return v;
  }
}

/** Checks a `POST /api/v1/abuse-reports` body against the wire contract (spec section 5). */
export function validateAbuseReport(body: unknown): AbuseValidation {
  if (!isObj(body)) return { ok: false, errors: ['body must be a JSON object'] };
  const c = new Checker();
  c.unknown(body, ['v', 'reason', 'comment', 'email', 'server', 'channel', 'target', 'message', 'truncated', 'client'], '');
  if (body.v !== 1) c.errors.push('v must be 1');
  const reason = c.oneOf(body, 'reason', 'reason', ABUSE_REASONS);
  const comment = c.str(body, 'comment', 'comment', { required: false, max: 500, multiline: true });
  const email = c.str(body, 'email', 'email', { required: false, max: 254, pattern: /^[^\s@]+@[^\s@]+$/ });
  const channel = c.str(body, 'channel', 'channel', { required: false, max: 128 });
  const truncated = c.bool(body, 'truncated', 'truncated');

  const server = c.object(body, 'server', 'server', true);
  let serverValue: AbuseReportInput['server'] | null = null;
  if (server) {
    c.unknown(server, ['host', 'port', 'name'], 'server.');
    const host = c.str(server, 'host', 'server.host', { required: true, max: 253, pattern: /^\S+$/ });
    const port = server.port;
    if (!Number.isInteger(port) || (port as number) < 1 || (port as number) > 65535) c.errors.push('server.port must be an integer from 1 to 65535');
    const name = c.str(server, 'name', 'server.name', { required: false, max: 128 });
    serverValue = { host: host ?? '', port: port as number, name };
  }

  const target = c.object(body, 'target', 'target', true);
  let targetValue: AbuseReportInput['target'] | null = null;
  if (target) {
    c.unknown(target, ['name', 'cert_hash', 'registered', 'comment'], 'target.');
    targetValue = {
      name: c.str(target, 'name', 'target.name', { required: true, max: 128 }) ?? '',
      cert_hash: c.str(target, 'cert_hash', 'target.cert_hash', { required: false, max: 40, pattern: /^[0-9a-f]{40}$/ }),
      registered: c.bool(target, 'registered', 'target.registered'),
      comment: c.str(target, 'comment', 'target.comment', { required: false, max: 1_000, multiline: true }),
    };
  }

  const message = c.object(body, 'message', 'message', false);
  let messageValue: AbuseReportInput['message'] = null;
  if (message) {
    c.unknown(message, ['text', 'sent_at', 'chat'], 'message.');
    const text = c.str(message, 'text', 'message.text', { required: true, max: 2_000, multiline: true });
    const sentAt = c.str(message, 'sent_at', 'message.sent_at', { required: true, max: 40, pattern: RFC3339_UTC });
    if (sentAt && RFC3339_UTC.test(sentAt) && Number.isNaN(Date.parse(sentAt))) c.errors.push('message.sent_at is not a valid time');
    const chat = c.oneOf(message, 'chat', 'message.chat', MESSAGE_CHATS);
    messageValue = { text: text ?? '', sent_at: sentAt ?? '', chat };
  }

  const client = c.object(body, 'client', 'client', true);
  let clientValue: AbuseReportInput['client'] | null = null;
  if (client) {
    c.unknown(client, ['app', 'version', 'platform', 'os_version'], 'client.');
    clientValue = {
      app: c.oneOf(client, 'app', 'client.app', CLIENT_APPS),
      version: c.str(client, 'version', 'client.version', { required: true, max: 64, pattern: /^[0-9A-Za-z.+-]+$/ }) ?? '',
      platform: c.oneOf(client, 'platform', 'client.platform', CLIENT_PLATFORMS),
      os_version: c.str(client, 'os_version', 'client.os_version', { required: false, max: 128, pattern: /^[\x20-\x7e]+$/ }),
    };
  }

  if (c.errors.length || !serverValue || !targetValue || !clientValue) return { ok: false, errors: c.errors };
  return {
    ok: true,
    value: { v: 1, reason, comment, email, server: serverValue, channel, target: targetValue, message: messageValue, truncated, client: clientValue },
  };
}

// ---- storage ----

/** RFC 3339 UTC to the second, as in the spec's `received_at`; also used for the retention cut-off so both compare as text. */
const isoSeconds = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, 'Z');

export interface AbuseReportRow {
  id: string;
  received_at: string;
  reason: AbuseReason;
  comment: string | null;
  email: string | null;
  server: { host: string; port: number; name: string | null };
  channel: string | null;
  target: { name: string; cert_hash: string | null; registered: boolean; comment: string | null };
  message: { text: string; sent_at: string; chat: string } | null;
  truncated: boolean;
  client: { app: string; version: string; platform: string; os_version: string | null };
  status: AbuseStatus;
  status_by: string | null;
  status_at: string | null;
  note: string;
  note_by: string | null;
  note_at: string | null;
}

/** What the list on the admin page shows: no free text, no email. */
export type AbuseReportSummary = Pick<AbuseReportRow, 'id' | 'received_at' | 'reason' | 'status' | 'channel'> & {
  server_host: string;
  server_name: string | null;
  target_name: string;
  kind: 'message' | 'person';
};

type Row = Record<string, unknown>;

function toRow(r: Row): AbuseReportRow {
  return {
    id: r.id as string,
    received_at: r.received_at as string,
    reason: r.reason as AbuseReason,
    comment: (r.comment as string | null) ?? null,
    email: (r.email as string | null) ?? null,
    server: { host: r.server_host as string, port: r.server_port as number, name: (r.server_name as string | null) ?? null },
    channel: (r.channel as string | null) ?? null,
    target: {
      name: r.target_name as string,
      cert_hash: (r.target_cert_hash as string | null) ?? null,
      registered: r.target_registered === 1,
      comment: (r.target_comment as string | null) ?? null,
    },
    message:
      r.message_text === null || r.message_text === undefined
        ? null
        : { text: r.message_text as string, sent_at: r.message_sent_at as string, chat: r.message_chat as string },
    truncated: r.truncated === 1,
    client: {
      app: r.client_app as string,
      version: r.client_version as string,
      platform: r.client_platform as string,
      os_version: (r.client_os_version as string | null) ?? null,
    },
    status: r.status as AbuseStatus,
    status_by: (r.status_by as string | null) ?? null,
    status_at: (r.status_at as string | null) ?? null,
    note: (r.note as string | null) ?? '',
    note_by: (r.note_by as string | null) ?? null,
    note_at: (r.note_at as string | null) ?? null,
  };
}

/** The abuse report table, in the service's SQLite next to the crash reports. No client address column. */
export class AbuseReports {
  private db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
    db.exec(`CREATE TABLE IF NOT EXISTS abuse_reports (
      id TEXT PRIMARY KEY,
      received_at TEXT NOT NULL,
      reason TEXT NOT NULL,
      comment TEXT,
      email TEXT,
      server_host TEXT NOT NULL,
      server_port INTEGER NOT NULL,
      server_name TEXT,
      channel TEXT,
      target_name TEXT NOT NULL,
      target_cert_hash TEXT,
      target_registered INTEGER NOT NULL,
      target_comment TEXT,
      message_text TEXT,
      message_sent_at TEXT,
      message_chat TEXT,
      truncated INTEGER NOT NULL,
      client_app TEXT NOT NULL,
      client_version TEXT NOT NULL,
      client_platform TEXT NOT NULL,
      client_os_version TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      status_by TEXT,
      status_at TEXT,
      note TEXT NOT NULL DEFAULT '',
      note_by TEXT,
      note_at TEXT
    );
    CREATE INDEX IF NOT EXISTS abuse_reports_received ON abuse_reports(received_at)`);
  }

  /** Stores a report under a new short id and returns it. */
  add(r: AbuseReportInput, now: Date = new Date(), makeId: () => string = newAbuseId): AbuseReportRow {
    const insert = this.db.prepare(
      `INSERT OR IGNORE INTO abuse_reports (id, received_at, reason, comment, email, server_host, server_port, server_name, channel,
         target_name, target_cert_hash, target_registered, target_comment, message_text, message_sent_at, message_chat, truncated,
         client_app, client_version, client_platform, client_os_version)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    // 32^6 ids: a collision is rare, and a fresh id is drawn when one happens.
    for (let attempt = 0; attempt < 10; attempt++) {
      const id = makeId();
      const res = insert.run(id, isoSeconds(now), r.reason, r.comment, r.email, r.server.host, r.server.port, r.server.name, r.channel,
        r.target.name, r.target.cert_hash, r.target.registered ? 1 : 0, r.target.comment, r.message?.text ?? null,
        r.message?.sent_at ?? null, r.message?.chat ?? null, r.truncated ? 1 : 0, r.client.app, r.client.version,
        r.client.platform, r.client.os_version);
      if (res.changes > 0) return this.get(id)!;
    }
    throw new Error('no free abuse report id');
  }

  get(id: string): AbuseReportRow | null {
    const r = this.db.prepare('SELECT * FROM abuse_reports WHERE id = ?').get(id) as Row | undefined;
    return r ? toRow(r) : null;
  }

  /** Newest first, optionally one status only. */
  list(status?: string, limit = 500): AbuseReportSummary[] {
    const filter = status && (ABUSE_STATUSES as readonly string[]).includes(status);
    const rows = this.db
      .prepare(
        `SELECT id, received_at, reason, status, channel, server_host, server_name, target_name, message_text IS NOT NULL AS has_message
         FROM abuse_reports ${filter ? 'WHERE status = ?' : ''} ORDER BY received_at DESC, rowid DESC LIMIT ?`,
      )
      .all(...(filter ? [status, limit] : [limit])) as Row[];
    return rows.map((r) => ({
      id: r.id as string,
      received_at: r.received_at as string,
      reason: r.reason as AbuseReason,
      status: r.status as AbuseStatus,
      channel: (r.channel as string | null) ?? null,
      server_host: r.server_host as string,
      server_name: (r.server_name as string | null) ?? null,
      target_name: r.target_name as string,
      kind: r.has_message ? 'message' : 'person',
    }));
  }

  openCount(): number {
    return (this.db.prepare(`SELECT COUNT(*) AS n FROM abuse_reports WHERE status = 'open'`).get() as { n: number }).n;
  }

  /** Changes status and/or note and records who did it and when. False when the report is gone. */
  update(id: string, change: { status?: AbuseStatus; note?: string }, by: string, now: Date = new Date()): boolean {
    const current = this.get(id);
    if (!current) return false;
    const ts = isoSeconds(now);
    if (change.status !== undefined && change.status !== current.status) {
      this.db.prepare('UPDATE abuse_reports SET status = ?, status_by = ?, status_at = ? WHERE id = ?').run(change.status, by, ts, id);
    }
    if (change.note !== undefined && change.note !== current.note) {
      this.db.prepare('UPDATE abuse_reports SET note = ?, note_by = ?, note_at = ? WHERE id = ?').run(change.note, by, ts, id);
    }
    return true;
  }

  /** Deletes every report that arrived before the cut-off, email and note included. */
  prune(before: Date): number {
    return Number(this.db.prepare('DELETE FROM abuse_reports WHERE received_at < ?').run(isoSeconds(before)).changes);
  }
}

// ---- channel card ----

/** Deep link into the admin page. */
export function abuseLink(origin: string, id: string): string {
  return cardUrl(`${origin.replace(/\/+$/, '')}/#/abuse/${encodeURIComponent(id)}`);
}

/**
 * The team channel's card for a new report: number, reason and server host only (FR-29.13). The
 * channel may be semi-public, so no comment, message text, names or email ever go in here.
 */
export function abuseCard(r: Pick<AbuseReportRow, 'id' | 'reason' | 'server'>, origin: string): Card {
  return {
    title: attr(`New abuse report ${r.id} · ${REASON_LABELS[r.reason]} · ${r.server.host}`, 160),
    color: 'warning',
    icon: 'warning',
    url: abuseLink(origin, r.id),
    lines: ['Please check it within 24 hours.'],
  };
}

// ---- routes ----

export interface AbuseRouteOptions {
  /** Client address for the limits; used for one keyed-hash lookup, never stored or logged. */
  clientIp: (c: Context) => string;
  /** Called with each stored report; must not throw (the card goes out in the background). */
  onReport: (r: AbuseReportRow) => void;
  now?: () => number;
}

/** `POST /` (mounted at /api/v1/abuse-reports): the public intake. */
export function abuseIntakeRoutes(store: AbuseReports, opts: AbuseRouteOptions): Hono {
  const now = opts.now ?? Date.now;
  const perMinute = new AnonymousRateLimiter(ABUSE_PER_MINUTE, 60_000, now, MAX_LIMIT_KEYS);
  const perDay = new AnonymousRateLimiter(ABUSE_PER_DAY, DAY_MS, now, MAX_LIMIT_KEYS);
  const r = new Hono();
  r.post(
    '/',
    bodyLimit({ maxSize: ABUSE_MAX_BODY, onError: (c) => c.json({ error: 'body too large' }, 413) }),
    async (c) => {
      const ip = opts.clientIp(c);
      const wait = perMinute.check(ip) || perDay.check(ip);
      if (wait > 0) {
        c.header('Retry-After', String(wait));
        return c.json({ error: 'rate limited' }, 429);
      }
      const type = (c.req.header('content-type') ?? '').split(';')[0].trim().toLowerCase();
      if (type !== 'application/json') return c.json({ errors: ['content-type must be application/json'] }, 415);
      let body: unknown;
      try {
        body = await c.req.json();
      } catch {
        return c.json({ errors: ['body is not valid JSON'] }, 400);
      }
      const parsed = validateAbuseReport(body);
      if (!parsed.ok) return c.json({ errors: parsed.errors }, 400);
      const row = store.add(parsed.value, new Date(now()));
      opts.onReport(row);
      return c.json({ id: row.id, received_at: row.received_at }, 201);
    },
  );
  // Long-lived limit entries are dropped when their window is over, also when nobody reports.
  const sweep = setInterval(() => {
    perMinute.sweep();
    perDay.sweep();
  }, 10 * 60_000);
  sweep.unref();
  return r;
}

/** Admin API (mounted at /api/admin/abuse-reports, behind the session and CSRF guards). */
export function abuseAdminRoutes(store: AbuseReports, who: (c: Context) => string, now: () => number = Date.now): Hono {
  const r = new Hono();
  r.get('/', (c) => c.json({ reports: store.list(c.req.query('status')), open: store.openCount() }));
  r.get('/:id', (c) => {
    const report = store.get(c.req.param('id'));
    return report ? c.json(report) : c.json({ error: 'not found' }, 404);
  });
  r.patch('/:id', async (c) => {
    const body = (await c.req.json().catch(() => null)) as { status?: unknown; note?: unknown } | null;
    if (!isObj(body)) return c.json({ error: 'body must be a JSON object' }, 400);
    const change: { status?: AbuseStatus; note?: string } = {};
    if (body.status !== undefined) {
      if (!(ABUSE_STATUSES as readonly unknown[]).includes(body.status)) return c.json({ error: `status must be one of ${ABUSE_STATUSES.join(', ')}` }, 400);
      change.status = body.status as AbuseStatus;
    }
    if (body.note !== undefined) {
      if (typeof body.note !== 'string' || charCount(body.note) > NOTE_MAX) return c.json({ error: `note must be text of at most ${NOTE_MAX} characters` }, 400);
      change.note = body.note;
    }
    if (!store.update(c.req.param('id'), change, who(c), new Date(now()))) return c.json({ error: 'not found' }, 404);
    return c.json(store.get(c.req.param('id')));
  });
  return r;
}
