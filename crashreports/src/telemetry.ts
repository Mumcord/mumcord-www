// The optional data donation of the Mumcord app (Mumcord issue 908, "Help improve Mumcord").
//
// Two public endpoints take anonymous reports: one per install or update, and the ongoing
// measurements people switched on. Nothing in a report names a person, a server or a computer,
// and the service adds nothing that could: no address, no ID, and only the day of arrival, not the
// time. Values that could single out a computer are made coarse here again, whatever the app sent
// (RAM to a common size, numbers rounded). Unknown fields are refused, so a later app version
// cannot start sending more without this file changing first.
//
// The admin page shows counts and medians (`summary`, `groups`) and, for the signed-in team, the
// stored rows as they are (`raw`).
import type { DatabaseSync } from 'node:sqlite';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { AnonymousRateLimiter } from './ratelimit.ts';

export const TELEMETRY_SCHEMA_VERSION = 1;
export const TELEMETRY_MAX_BODY = 8 * 1024;
/** Install and update reports per client address and day. */
export const INSTALL_PER_DAY = 5;
/** Metric reports per client address: the app sends one per ended connection. */
export const METRICS_PER_MINUTE = 6;
export const METRICS_PER_DAY = 100;
const MAX_LIMIT_KEYS = 50_000;
const DAY_MS = 86_400_000;

export const TELEMETRY_OS = ['windows', 'macos', 'linux', 'freebsd'] as const;
export const TELEMETRY_ARCH = ['x86_64', 'aarch64'] as const;
export const RAM_SIZES = [2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 256] as const;
export const SHARE_KINDS = ['screen', 'camera'] as const;
export const TRANSPORTS = ['udp', 'tcp'] as const;
/** The app's own rating of the audio path, as its connection info shows it. */
export const AUDIO_HEALTH = ['good', 'medium', 'poor'] as const;
export const ENCODERS = ['hardware', 'software'] as const;
export const SUMMARY_RANGES = [7, 30, 90] as const;
const MAX_SHARES = 8;
const MAX_ERROR_CODES = 8;

const VERSION_RE = /^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9A-Za-z.]{1,16})?$/;
/** Family names such as "AMD Ryzen 7" or "NVIDIA GeForce RTX 40": plain words, no serials. */
const FAMILY_RE = /^[A-Za-z0-9][A-Za-z0-9 ._()+/-]{0,47}$/;
/** Model names such as "AMD Ryzen 7 5800X3D": the same plain characters, a little longer. */
const MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9 ._()+/-]{0,63}$/;
const OS_VERSION_RE = /^[A-Za-z0-9][A-Za-z0-9 ._()-]{0,31}$/;
const CODE_RE = /^[a-z0-9][a-z0-9_.-]{0,39}$/;
const CODEC_RE = /^[a-z0-9][a-z0-9.-]{0,15}$/;

export interface InstallReport {
  app_version: string;
  os: string;
  arch: string;
  kind: 'install' | 'update';
  from_version: string | null;
}

export interface ShareReport {
  kind: (typeof SHARE_KINDS)[number];
  codec: string;
  width: number;
  height: number;
  fps: number;
  encoder: (typeof ENCODERS)[number];
  dropped_frames_pct: number;
  duration_s: number;
}

export interface MetricsReport {
  app_version: string;
  os: string;
  os_version: string | null;
  /** The distribution or edition, e.g. "Arch Linux", "Ubuntu", "Windows 11 Pro". */
  os_distro: string | null;
  arch: string;
  cpu: string | null;
  /** The exact processor model, e.g. "AMD Ryzen 7 5800X3D". */
  cpu_model: string | null;
  ram_gb: number | null;
  gpu: string | null;
  /** The exact graphics card model, e.g. "NVIDIA GeForce RTX 4070 Ti". */
  gpu_model: string | null;
  latency_ms: number | null;
  packet_loss_pct: number | null;
  jitter_ms: number | null;
  transport: (typeof TRANSPORTS)[number] | null;
  total_latency_ms: number | null;
  jitter_buffer_ms: number | null;
  send_bitrate_kbps: number | null;
  server_limit_kbps: number | null;
  audio_health: (typeof AUDIO_HEALTH)[number] | null;
  /** Why the audio is not rated good, as a code such as `high_cpu`. */
  audio_issue: string | null;
  dropouts: number | null;
  late_frames: number | null;
  concealed_frames: number | null;
  processing_avg_ms: number | null;
  processing_max_ms: number | null;
  realtime_audio: boolean | null;
  duration_s: number | null;
  reconnects: number | null;
  error_codes: string[];
  mumpeer_version: string | null;
  mumbot_version: string | null;
  shares: ShareReport[];
}

type Parsed<T> = { ok: true; value: T } | { ok: false; errors: string[] };
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Collects the problems of one report; every reader returns a usable value so parsing goes on. */
class Check {
  errors: string[] = [];
  /** The object at `key`, with every key outside `allowed` reported. */
  object(parent: Obj, key: string, allowed: readonly string[], required = true): Obj {
    const v = parent[key];
    if (v === undefined && !required) return {};
    if (!isObj(v)) {
      this.errors.push(`${key} must be an object`);
      return {};
    }
    this.known(v, allowed, `${key}.`);
    return v;
  }
  known(o: Obj, allowed: readonly string[], prefix = ''): void {
    for (const k of Object.keys(o)) if (!allowed.includes(k)) this.errors.push(`unknown field ${prefix}${k}`);
  }
  text(o: Obj, key: string, re: RegExp, name = key): string | null {
    const v = o[key];
    if (v === undefined || v === null) return null;
    if (typeof v !== 'string' || !re.test(v)) {
      this.errors.push(`${name} has an invalid value`);
      return null;
    }
    return v;
  }
  required(o: Obj, key: string, re: RegExp, name = key): string {
    const v = this.text(o, key, re, name);
    if (v === null && o[key] === undefined) this.errors.push(`${name} is required`);
    return v ?? '';
  }
  choice<T extends string>(o: Obj, key: string, of: readonly T[], name = key): T {
    const v = o[key];
    if (typeof v !== 'string' || !(of as readonly string[]).includes(v)) {
      this.errors.push(`${name} must be one of ${of.join(', ')}`);
      return of[0];
    }
    return v as T;
  }
  optionalChoice<T extends string>(o: Obj, key: string, of: readonly T[], name = key): T | null {
    return o[key] === undefined || o[key] === null ? null : this.choice(o, key, of, name);
  }
  flag(o: Obj, key: string, name = key): boolean | null {
    const v = o[key];
    if (v === undefined || v === null) return null;
    if (typeof v !== 'boolean') this.errors.push(`${name} must be true or false`);
    return v === true;
  }
  /** A finite number in the range, rounded to `step`; null when absent. */
  number(o: Obj, key: string, min: number, max: number, step: number, name = key): number | null {
    const v = o[key];
    if (v === undefined || v === null) return null;
    if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) {
      this.errors.push(`${name} must be a number from ${min} to ${max}`);
      return null;
    }
    return Number((Math.round(v / step) * step).toFixed(3));
  }
}

function schemaVersion(c: Check, o: Obj): void {
  if (o.v !== TELEMETRY_SCHEMA_VERSION) c.errors.push(`v must be ${TELEMETRY_SCHEMA_VERSION}`);
}

/** The common size next to the reported amount of RAM. */
export function ramSize(gb: number): number {
  return RAM_SIZES.reduce((best, s) => (Math.abs(s - gb) < Math.abs(best - gb) ? s : best), RAM_SIZES[0]);
}

export function validateInstall(body: unknown): Parsed<InstallReport> {
  const c = new Check();
  if (!isObj(body)) return { ok: false, errors: ['body must be a JSON object'] };
  c.known(body, ['v', 'app_version', 'os', 'arch', 'kind', 'from_version']);
  schemaVersion(c, body);
  const value: InstallReport = {
    app_version: c.required(body, 'app_version', VERSION_RE),
    os: c.choice(body, 'os', TELEMETRY_OS),
    arch: c.choice(body, 'arch', TELEMETRY_ARCH),
    kind: c.choice(body, 'kind', ['install', 'update'] as const),
    from_version: c.text(body, 'from_version', VERSION_RE),
  };
  if (value.kind === 'update' && !value.from_version && !c.errors.length) c.errors.push('from_version is required for an update');
  if (value.kind === 'install' && value.from_version) c.errors.push('from_version is only for an update');
  return c.errors.length ? { ok: false, errors: c.errors } : { ok: true, value };
}

const VOICE_FIELDS = [
  'latency_ms', 'packet_loss_pct', 'jitter_ms', 'transport', 'total_latency_ms', 'jitter_buffer_ms', 'send_bitrate_kbps',
  'server_limit_kbps', 'audio_health', 'audio_issue', 'dropouts', 'late_frames', 'concealed_frames', 'processing_avg_ms',
  'processing_max_ms', 'realtime_audio',
] as const;

export function validateMetrics(body: unknown): Parsed<MetricsReport> {
  const c = new Check();
  if (!isObj(body)) return { ok: false, errors: ['body must be a JSON object'] };
  c.known(body, ['v', 'system', 'voice', 'connection', 'shares']);
  schemaVersion(c, body);
  const sys = c.object(body, 'system', ['app_version', 'os', 'os_version', 'os_distro', 'arch', 'cpu', 'cpu_model', 'ram_gb', 'gpu', 'gpu_model']);
  const voice = c.object(body, 'voice', VOICE_FIELDS, false);
  const conn = c.object(body, 'connection', ['duration_s', 'reconnects', 'error_codes', 'mumpeer_version', 'mumbot_version'], false);

  const ram = c.number(sys, 'ram_gb', 1, 4096, 1, 'system.ram_gb');
  let error_codes: string[] = [];
  if (conn.error_codes !== undefined) {
    const list = conn.error_codes;
    if (!Array.isArray(list) || list.length > MAX_ERROR_CODES || !list.every((e) => typeof e === 'string' && CODE_RE.test(e))) {
      c.errors.push(`connection.error_codes must be at most ${MAX_ERROR_CODES} short codes (a-z, 0-9, _ . -)`);
    } else error_codes = [...new Set(list as string[])];
  }

  const shares: ShareReport[] = [];
  if (body.shares !== undefined) {
    if (!Array.isArray(body.shares) || body.shares.length > MAX_SHARES) c.errors.push(`shares must be a list of at most ${MAX_SHARES}`);
    else
      body.shares.forEach((s: unknown, i) => {
        const p = `shares[${i}].`;
        if (!isObj(s)) return void c.errors.push(`shares[${i}] must be an object`);
        c.known(s, ['kind', 'codec', 'width', 'height', 'fps', 'encoder', 'dropped_frames_pct', 'duration_s'], p);
        const need = (key: string, min: number, max: number, step: number) => {
          const n = c.number(s, key, min, max, step, p + key);
          if (n === null && s[key] === undefined) c.errors.push(`${p}${key} is required`);
          return n ?? 0;
        };
        shares.push({
          kind: c.choice(s, 'kind', SHARE_KINDS, p + 'kind'),
          codec: c.required(s, 'codec', CODEC_RE, p + 'codec'),
          width: need('width', 16, 16384, 1),
          height: need('height', 16, 16384, 1),
          fps: need('fps', 1, 480, 1),
          encoder: c.choice(s, 'encoder', ENCODERS, p + 'encoder'),
          dropped_frames_pct: need('dropped_frames_pct', 0, 100, 0.1),
          duration_s: need('duration_s', 0, 7 * 86_400, 1),
        });
      });
  }

  const value: MetricsReport = {
    app_version: c.required(sys, 'app_version', VERSION_RE, 'system.app_version'),
    os: c.choice(sys, 'os', TELEMETRY_OS, 'system.os'),
    os_version: c.text(sys, 'os_version', OS_VERSION_RE, 'system.os_version'),
    os_distro: c.text(sys, 'os_distro', FAMILY_RE, 'system.os_distro'),
    arch: c.choice(sys, 'arch', TELEMETRY_ARCH, 'system.arch'),
    cpu: c.text(sys, 'cpu', FAMILY_RE, 'system.cpu'),
    cpu_model: c.text(sys, 'cpu_model', MODEL_RE, 'system.cpu_model'),
    ram_gb: ram === null ? null : ramSize(ram),
    gpu: c.text(sys, 'gpu', FAMILY_RE, 'system.gpu'),
    gpu_model: c.text(sys, 'gpu_model', MODEL_RE, 'system.gpu_model'),
    latency_ms: c.number(voice, 'latency_ms', 0, 10_000, 1, 'voice.latency_ms'),
    packet_loss_pct: c.number(voice, 'packet_loss_pct', 0, 100, 0.1, 'voice.packet_loss_pct'),
    jitter_ms: c.number(voice, 'jitter_ms', 0, 10_000, 1, 'voice.jitter_ms'),
    transport: c.optionalChoice(voice, 'transport', TRANSPORTS, 'voice.transport'),
    total_latency_ms: c.number(voice, 'total_latency_ms', 0, 10_000, 1, 'voice.total_latency_ms'),
    jitter_buffer_ms: c.number(voice, 'jitter_buffer_ms', 0, 10_000, 1, 'voice.jitter_buffer_ms'),
    send_bitrate_kbps: c.number(voice, 'send_bitrate_kbps', 0, 100_000, 1, 'voice.send_bitrate_kbps'),
    server_limit_kbps: c.number(voice, 'server_limit_kbps', 0, 100_000, 1, 'voice.server_limit_kbps'),
    audio_health: c.optionalChoice(voice, 'audio_health', AUDIO_HEALTH, 'voice.audio_health'),
    audio_issue: c.text(voice, 'audio_issue', CODE_RE, 'voice.audio_issue'),
    dropouts: c.number(voice, 'dropouts', 0, 10_000_000, 1, 'voice.dropouts'),
    late_frames: c.number(voice, 'late_frames', 0, 10_000_000, 1, 'voice.late_frames'),
    concealed_frames: c.number(voice, 'concealed_frames', 0, 10_000_000, 1, 'voice.concealed_frames'),
    processing_avg_ms: c.number(voice, 'processing_avg_ms', 0, 10_000, 0.1, 'voice.processing_avg_ms'),
    processing_max_ms: c.number(voice, 'processing_max_ms', 0, 10_000, 0.1, 'voice.processing_max_ms'),
    realtime_audio: c.flag(voice, 'realtime_audio', 'voice.realtime_audio'),
    duration_s: c.number(conn, 'duration_s', 0, 30 * 86_400, 1, 'connection.duration_s'),
    reconnects: c.number(conn, 'reconnects', 0, 10_000, 1, 'connection.reconnects'),
    error_codes,
    mumpeer_version: c.text(conn, 'mumpeer_version', VERSION_RE, 'connection.mumpeer_version'),
    mumbot_version: c.text(conn, 'mumbot_version', VERSION_RE, 'connection.mumbot_version'),
    shares,
  };
  return c.errors.length ? { ok: false, errors: c.errors } : { ok: true, value };
}

// ---- storage ----

const SCHEMA = `
CREATE TABLE IF NOT EXISTS telemetry_installs (
  day TEXT NOT NULL,
  app_version TEXT NOT NULL,
  os TEXT NOT NULL,
  arch TEXT NOT NULL,
  kind TEXT NOT NULL,
  from_version TEXT
);
CREATE INDEX IF NOT EXISTS telemetry_installs_day ON telemetry_installs(day);
CREATE TABLE IF NOT EXISTS telemetry_metrics (
  day TEXT NOT NULL,
  app_version TEXT NOT NULL,
  os TEXT NOT NULL,
  os_version TEXT,
  arch TEXT NOT NULL,
  cpu TEXT,
  ram_gb INTEGER,
  gpu TEXT,
  latency_ms REAL,
  packet_loss_pct REAL,
  jitter_ms REAL,
  transport TEXT,
  total_latency_ms REAL,
  jitter_buffer_ms REAL,
  send_bitrate_kbps REAL,
  server_limit_kbps REAL,
  audio_health TEXT,
  audio_issue TEXT,
  dropouts INTEGER,
  late_frames INTEGER,
  concealed_frames INTEGER,
  processing_avg_ms REAL,
  processing_max_ms REAL,
  realtime_audio INTEGER,
  duration_s INTEGER,
  reconnects INTEGER,
  error_codes TEXT NOT NULL DEFAULT '[]',
  mumpeer_version TEXT,
  mumbot_version TEXT,
  cpu_model TEXT,
  gpu_model TEXT,
  os_distro TEXT
);
CREATE INDEX IF NOT EXISTS telemetry_metrics_day ON telemetry_metrics(day);
CREATE TABLE IF NOT EXISTS telemetry_shares (
  day TEXT NOT NULL,
  app_version TEXT NOT NULL,
  os TEXT NOT NULL,
  kind TEXT NOT NULL,
  codec TEXT NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  fps INTEGER NOT NULL,
  encoder TEXT NOT NULL,
  dropped_frames_pct REAL NOT NULL,
  duration_s INTEGER NOT NULL,
  cpu TEXT,
  gpu TEXT,
  mumpeer_version TEXT,
  cpu_model TEXT,
  gpu_model TEXT,
  os_distro TEXT
);
CREATE INDEX IF NOT EXISTS telemetry_shares_day ON telemetry_shares(day);
`;

/** The UTC day of a moment, `2026-12-15`. Reports keep only this, never the time. */
export const dayOf = (d: Date): string => d.toISOString().slice(0, 10);

export interface Count {
  name: string;
  count: number;
}
export interface Quantiles {
  n: number;
  median: number | null;
  p95: number | null;
}

/** Median and 95th percentile of the values (nearest rank), null without values. */
export function quantiles(values: number[]): Quantiles {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return { n: 0, median: null, p95: null };
  const at = (p: number) => v[Math.min(v.length - 1, Math.max(0, Math.ceil(p * v.length) - 1))];
  return { n: v.length, median: at(0.5), p95: at(0.95) };
}

/** Compares versions number by number, so 0.10.0 sorts after 0.9.0. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(/[.-]/).map(Number);
  const pb = b.split(/[.-]/).map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  return a.localeCompare(b);
}

/** Groups with fewer reports than this are folded into "Other", so a rare combination shows no values of its own. */
export const MIN_GROUP = 5;
const MAX_GROUPS = 200;
export interface GroupResult {
  kind: 'voice' | 'shares';
  by: string;
  days: number;
  q: string;
  minGroup: number;
  /** Groups that match and are large enough, largest first. */
  groups: (VoiceGroup | ShareGroup)[];
  /** Matching groups left out because they have fewer than `minGroup` reports. */
  hidden: number;
}

export interface VoiceGroup {
  name: string;
  n: number;
  latency: number | null;
  totalLatency: number | null;
  loss: number | null;
  jitter: number | null;
  processing: number | null;
  processingMax: number | null;
  dropoutsPerHour: number | null;
  lateFramesPerHour: number | null;
  /** Share of the rated reports whose audio was not rated good, in percent. */
  notGoodPct: number | null;
  reconnectsPerHour: number | null;
}
export interface ShareGroup {
  name: string;
  n: number;
  dropped: number | null;
  droppedP95: number | null;
  duration: number | null;
  /** Share encoded by the graphics card, in percent. */
  hardwarePct: number | null;
}
export const VOICE_DIMENSIONS = ['cpu_model', 'cpu', 'gpu_model', 'gpu', 'ram', 'os', 'os_distro', 'os_version', 'app_version', 'transport', 'realtime'] as const;
export const SHARE_DIMENSIONS = ['codec', 'encoder', 'resolution', 'fps', 'gpu_model', 'gpu', 'cpu_model', 'cpu', 'os', 'os_distro', 'kind', 'app_version', 'mumpeer'] as const;

export interface TelemetrySummary {
  filter: SummaryFilter | null;
  days: number;
  from: string;
  to: string;
  retention: { installDays: number; metricsDays: number };
  totals: { installs: number; updates: number; metrics: number; shares: number };
  /** The same four counts for the period right before, for the change next to each number. */
  previous: { installs: number; updates: number; metrics: number; shares: number };
  perDay: { day: string; installs: number; updates: number; metrics: number }[];
  versions: Count[];
  updatesFrom: Count[];
  os: Count[];
  arch: Count[];
  cpu: Count[];
  gpu: Count[];
  ram: Count[];
  distro: Count[];
  voice: {
    latency: Quantiles;
    loss: Quantiles;
    jitter: Quantiles;
    totalLatency: Quantiles;
    jitterBuffer: Quantiles;
    sendBitrate: Quantiles;
    serverLimit: Quantiles;
    processingAvg: Quantiles;
    processingMax: Quantiles;
    /** Per hour connected, over all reports that carry the counter and a duration. */
    dropoutsPerHour: number | null;
    lateFramesPerHour: number | null;
    concealedFramesPerHour: number | null;
    transport: Count[];
    health: Count[];
    issues: Count[];
    realtime: Count[];
    perDay: { day: string; latency: number | null; loss: number | null; jitter: number | null; n: number }[];
    byVersion: { version: string; n: number; latency: number | null; loss: number | null; jitter: number | null }[];
  };
  connections: {
    duration: Quantiles;
    reconnectsPerHour: number | null;
    withReconnect: number;
    errors: Count[];
    mumpeer: Count[];
    mumbot: Count[];
  };
  shares: {
    kinds: Count[];
    codecs: Count[];
    resolutions: Count[];
    fps: Count[];
    encoders: Count[];
    dropped: Quantiles;
    duration: Quantiles;
  };
}

type Row = Record<string, string | number | null>;

function tally(values: (string | number | null | undefined)[], limit = 8): Count[] {
  const m = new Map<string, number>();
  for (const v of values) if (v !== null && v !== undefined && v !== '') m.set(String(v), (m.get(String(v)) ?? 0) + 1);
  const all = [...m].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  if (all.length <= limit) return all;
  const rest = all.slice(limit - 1).reduce((n, c) => n + c.count, 0);
  return [...all.slice(0, limit - 1), { name: 'Other', count: rest }];
}

/** How each grouping reads its value from a row; undefined when the table has no such column. */
/** Every field a summary can be narrowed by. */
export const FILTER_DIMENSIONS = [...new Set<string>([...VOICE_DIMENSIONS, ...SHARE_DIMENSIONS])];
const GROUP_KEYS: Record<string, (r: Row) => string | number | null | undefined> = {
  cpu: (r) => r.cpu,
  cpu_model: (r) => r.cpu_model,
  gpu: (r) => r.gpu,
  gpu_model: (r) => r.gpu_model,
  ram: (r) => (r.ram_gb === null || r.ram_gb === undefined ? null : `${r.ram_gb} GB`),
  os: (r) => r.os,
  os_distro: (r) => r.os_distro,
  os_version: (r) => (r.os_version === null || r.os_version === undefined ? null : `${r.os} ${r.os_version}`),
  app_version: (r) => r.app_version,
  transport: (r) => r.transport,
  realtime: (r) => (r.realtime_audio === null || r.realtime_audio === undefined ? null : r.realtime_audio ? 'on' : 'off'),
  codec: (r) => r.codec,
  encoder: (r) => r.encoder,
  resolution: (r) => (r.width === undefined ? null : `${r.width}×${r.height}`),
  fps: (r) => (r.fps === undefined ? null : `${r.fps} fps`),
  kind: (r) => r.kind,
  arch: (r) => r.arch,
  mumpeer: (r) => r.mumpeer_version,
};

export const RAW_TABLES = { metrics: 'telemetry_metrics', shares: 'telemetry_shares', installs: 'telemetry_installs' } as const;
export const RAW_PAGE = 100;
export interface SummaryFilter {
  by: string;
  name: string;
}

export class Telemetry {
  private readonly db: DatabaseSync;
  constructor(db: DatabaseSync) {
    this.db = db;
    db.exec(SCHEMA);
  }

  addInstall(r: InstallReport, at: Date): void {
    this.db
      .prepare('INSERT INTO telemetry_installs (day, app_version, os, arch, kind, from_version) VALUES (?, ?, ?, ?, ?, ?)')
      .run(dayOf(at), r.app_version, r.os, r.arch, r.kind, r.from_version);
  }

  addMetrics(r: MetricsReport, at: Date): void {
    const day = dayOf(at);
    this.db
      .prepare(
        `INSERT INTO telemetry_metrics (day, app_version, os, os_version, arch, cpu, ram_gb, gpu, latency_ms, packet_loss_pct,
           jitter_ms, duration_s, reconnects, error_codes, mumpeer_version, mumbot_version, transport, total_latency_ms,
           jitter_buffer_ms, send_bitrate_kbps, server_limit_kbps, audio_health, audio_issue, dropouts, late_frames,
           concealed_frames, processing_avg_ms, processing_max_ms, realtime_audio, cpu_model, gpu_model, os_distro)
         VALUES (${Array(32).fill('?').join(', ')})`,
      )
      .run(
        day, r.app_version, r.os, r.os_version, r.arch, r.cpu, r.ram_gb, r.gpu, r.latency_ms, r.packet_loss_pct,
        r.jitter_ms, r.duration_s, r.reconnects, JSON.stringify(r.error_codes), r.mumpeer_version, r.mumbot_version, r.transport, r.total_latency_ms,
        r.jitter_buffer_ms, r.send_bitrate_kbps, r.server_limit_kbps, r.audio_health, r.audio_issue, r.dropouts, r.late_frames,
        r.concealed_frames, r.processing_avg_ms, r.processing_max_ms, r.realtime_audio === null ? null : Number(r.realtime_audio), r.cpu_model, r.gpu_model, r.os_distro,
      );
    // Shares are stored on their own, without a link to the report they came with; they keep the
    // processor and graphics card family and the relay version, so trouble can be told apart by them.
    const add = this.db.prepare(
      `INSERT INTO telemetry_shares (day, app_version, os, kind, codec, width, height, fps, encoder, dropped_frames_pct, duration_s, cpu, gpu, mumpeer_version, cpu_model, gpu_model, os_distro)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const s of r.shares) add.run(day, r.app_version, r.os, s.kind, s.codec, s.width, s.height, s.fps, s.encoder, s.dropped_frames_pct, s.duration_s, r.cpu, r.gpu, r.mumpeer_version, r.cpu_model, r.gpu_model, r.os_distro);
  }

  /** Deletes install reports and measurements older than their retention; returns how many rows went. */
  prune(installsBefore: Date, metricsBefore: Date): number {
    let n = Number(this.db.prepare('DELETE FROM telemetry_installs WHERE day < ?').run(dayOf(installsBefore)).changes);
    n += Number(this.db.prepare('DELETE FROM telemetry_metrics WHERE day < ?').run(dayOf(metricsBefore)).changes);
    n += Number(this.db.prepare('DELETE FROM telemetry_shares WHERE day < ?').run(dayOf(metricsBefore)).changes);
    return n;
  }

  /**
   * The measurements of a period grouped by one property, for the comparison tables and the model
   * search. `q` keeps the groups whose name contains it. A group below MIN_GROUP reports gets no
   * values: it is only counted in `hidden`.
   */
  groups(kind: 'voice' | 'shares', by: string, days: number, now: Date, q = ''): GroupResult {
    const to = dayOf(now);
    const from = dayOf(new Date(now.getTime() - (days - 1) * DAY_MS));
    const rows = this.rows(kind === 'voice' ? 'telemetry_metrics' : 'telemetry_shares', from, to);
    const num = (rs: Row[], key: string) => rs.map((r) => r[key]).filter((v): v is number => typeof v === 'number');
    const med = (rows: Row[], key: string) => quantiles(num(rows, key)).median;
    const rate = (rows: Row[], key: string): number | null => {
      const with_ = rows.filter((r) => typeof r[key] === 'number' && Number(r.duration_s) > 0);
      const h = with_.reduce((a, r) => a + Number(r.duration_s), 0) / 3600;
      return h > 0 ? Math.round((with_.reduce((a, r) => a + Number(r[key]), 0) / h) * 100) / 100 : null;
    };
    const pct = (part: number, all: number) => (all ? Math.round((part / all) * 1000) / 10 : null);
    const voiceGroup = (name: string, g: Row[]): VoiceGroup => {
      const rated = g.filter((r) => r.audio_health !== null);
      return {
        name,
        n: g.length,
        latency: med(g, 'latency_ms'),
        totalLatency: med(g, 'total_latency_ms'),
        loss: med(g, 'packet_loss_pct'),
        jitter: med(g, 'jitter_ms'),
        processing: med(g, 'processing_avg_ms'),
        processingMax: med(g, 'processing_max_ms'),
        dropoutsPerHour: rate(g, 'dropouts'),
        lateFramesPerHour: rate(g, 'late_frames'),
        notGoodPct: pct(rated.filter((r) => r.audio_health !== 'good').length, rated.length),
        reconnectsPerHour: rate(g, 'reconnects'),
      };
    };
    const shareGroup = (name: string, g: Row[]): ShareGroup => {
      const q = quantiles(num(g, 'dropped_frames_pct'));
      return { name, n: g.length, dropped: q.median, droppedP95: q.p95, duration: med(g, 'duration_s'), hardwarePct: pct(g.filter((r) => r.encoder === 'hardware').length, g.length) };
    };

    const key = GROUP_KEYS[by];
    const needle = q.trim().toLowerCase();
    const by_ = new Map<string, Row[]>();
    for (const r of rows) {
      const k = key(r);
      if (k === null || k === undefined || k === '') continue;
      if (needle && !String(k).toLowerCase().includes(needle)) continue;
      const list = by_.get(String(k));
      if (list) list.push(r);
      else by_.set(String(k), [r]);
    }
    const all = [...by_].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
    const shown = all.filter(([, g]) => g.length >= MIN_GROUP).slice(0, MAX_GROUPS);
    const make = kind === 'voice' ? voiceGroup : shareGroup;
    return { kind, by, days, q: q.trim(), minGroup: MIN_GROUP, groups: shown.map(([name, g]) => make(name, g)), hidden: all.length - shown.length };
  }

  /** Single stored rows, newest day first, for the raw data view. `q` matches any text column. */
  raw(table: keyof typeof RAW_TABLES, days: number, now: Date, q = '', offset = 0): { columns: string[]; rows: Row[]; total: number; offset: number; page: number } {
    const name = RAW_TABLES[table];
    const from = dayOf(new Date(now.getTime() - (days - 1) * DAY_MS));
    const columns = (this.db.prepare(`PRAGMA table_info(${name})`).all() as { name: string; type: string }[]);
    const needle = q.trim();
    const text = columns.filter((c) => c.type === 'TEXT').map((c) => `${c.name} LIKE ? ESCAPE '!'`);
    const where = `day >= ?${needle ? ` AND (${text.join(' OR ')})` : ''}`;
    const like = `%${needle.replace(/[!%_]/g, '!$&')}%`;
    const args = [from, ...(needle ? text.map(() => like) : [])];
    const total = Number((this.db.prepare(`SELECT COUNT(*) AS n FROM ${name} WHERE ${where}`).get(...args) as { n: number }).n);
    const rows = this.db.prepare(`SELECT * FROM ${name} WHERE ${where} ORDER BY day DESC, rowid DESC LIMIT ? OFFSET ?`).all(...args, RAW_PAGE, Math.max(0, offset)) as Row[];
    return { columns: columns.map((c) => c.name), rows, total, offset: Math.max(0, offset), page: RAW_PAGE };
  }

  private rows(table: string, from: string, to: string): Row[] {
    return this.db.prepare(`SELECT * FROM ${table} WHERE day >= ? AND day <= ?`).all(from, to) as Row[];
  }

  /** The totals of a period; with a filter only the reports of one group (one model, one codec, …). */
  summary(days: number, now: Date, retention: { installDays: number; metricsDays: number }, filter: SummaryFilter | null = null): TelemetrySummary {
    const to = dayOf(now);
    const from = dayOf(new Date(now.getTime() - (days - 1) * DAY_MS));
    const prevTo = dayOf(new Date(now.getTime() - days * DAY_MS));
    const prevFrom = dayOf(new Date(now.getTime() - (2 * days - 1) * DAY_MS));
    const key = filter ? GROUP_KEYS[filter.by] : null;
    const only = (rows: Row[]) => (key ? rows.filter((r) => String(key(r) ?? '') === filter!.name) : rows);
    const installs = only(this.rows('telemetry_installs', from, to));
    const metrics = only(this.rows('telemetry_metrics', from, to));
    const shares = only(this.rows('telemetry_shares', from, to));
    const prevInstalls = only(this.rows('telemetry_installs', prevFrom, prevTo));
    const num = (rows: Row[], key: string) => rows.map((r) => r[key]).filter((v): v is number => typeof v === 'number');
    const prevCount = (table: string) => only(this.rows(table, prevFrom, prevTo)).length;

    const perDay = [];
    const voiceDay = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = dayOf(new Date(now.getTime() - i * DAY_MS));
      const m = metrics.filter((r) => r.day === day);
      perDay.push({
        day,
        installs: installs.filter((r) => r.day === day && r.kind === 'install').length,
        updates: installs.filter((r) => r.day === day && r.kind === 'update').length,
        metrics: m.length,
      });
      voiceDay.push({
        day,
        latency: quantiles(num(m, 'latency_ms')).median,
        loss: quantiles(num(m, 'packet_loss_pct')).median,
        jitter: quantiles(num(m, 'jitter_ms')).median,
        n: m.length,
      });
    }

    const versions = [...new Set(metrics.map((r) => String(r.app_version)))].sort(compareVersions).reverse().slice(0, 6);
    const hours = num(metrics, 'duration_s').reduce((a, b) => a + b, 0) / 3600;
    const reconnects = num(metrics, 'reconnects').reduce((a, b) => a + b, 0);
    const errors = metrics.flatMap((r) => {
      try {
        return JSON.parse(String(r.error_codes)) as string[];
      } catch {
        return [];
      }
    });

    const perHour = (key: string): number | null => {
      const rows = metrics.filter((r) => typeof r[key] === 'number' && Number(r.duration_s) > 0);
      const h = rows.reduce((a, r) => a + Number(r.duration_s), 0) / 3600;
      return h > 0 ? Math.round((rows.reduce((a, r) => a + Number(r[key]), 0) / h) * 100) / 100 : null;
    };

    return {
      filter,
      days,
      from,
      to,
      retention,
      totals: {
        installs: installs.filter((r) => r.kind === 'install').length,
        updates: installs.filter((r) => r.kind === 'update').length,
        metrics: metrics.length,
        shares: shares.length,
      },
      previous: {
        installs: prevInstalls.filter((r) => r.kind === 'install').length,
        updates: prevInstalls.filter((r) => r.kind === 'update').length,
        metrics: prevCount('telemetry_metrics'),
        shares: prevCount('telemetry_shares'),
      },
      perDay,
      versions: tally([...installs, ...metrics].map((r) => r.app_version)).sort((a, b) =>
        a.name === 'Other' ? 1 : b.name === 'Other' ? -1 : compareVersions(b.name, a.name),
      ),
      updatesFrom: tally(installs.filter((r) => r.kind === 'update').map((r) => r.from_version), 6),
      os: tally([...installs, ...metrics].map((r) => r.os)),
      arch: tally([...installs, ...metrics].map((r) => r.arch)),
      cpu: tally(metrics.map((r) => r.cpu)),
      gpu: tally(metrics.map((r) => r.gpu)),
      distro: tally(metrics.map((r) => r.os_distro), 10),
      ram: tally(metrics.map((r) => r.ram_gb), 12).sort((a, b) => Number(a.name) - Number(b.name)),
      voice: {
        latency: quantiles(num(metrics, 'latency_ms')),
        loss: quantiles(num(metrics, 'packet_loss_pct')),
        jitter: quantiles(num(metrics, 'jitter_ms')),
        totalLatency: quantiles(num(metrics, 'total_latency_ms')),
        jitterBuffer: quantiles(num(metrics, 'jitter_buffer_ms')),
        sendBitrate: quantiles(num(metrics, 'send_bitrate_kbps')),
        serverLimit: quantiles(num(metrics, 'server_limit_kbps')),
        processingAvg: quantiles(num(metrics, 'processing_avg_ms')),
        processingMax: quantiles(num(metrics, 'processing_max_ms')),
        dropoutsPerHour: perHour('dropouts'),
        lateFramesPerHour: perHour('late_frames'),
        concealedFramesPerHour: perHour('concealed_frames'),
        transport: tally(metrics.map((r) => r.transport)),
        health: tally(metrics.map((r) => r.audio_health)),
        issues: tally(metrics.map((r) => r.audio_issue)),
        realtime: tally(metrics.map((r) => (r.realtime_audio === null ? null : r.realtime_audio ? 'on' : 'off'))),
        perDay: voiceDay,
        byVersion: versions.map((version) => {
          const m = metrics.filter((r) => r.app_version === version);
          return {
            version,
            n: m.length,
            latency: quantiles(num(m, 'latency_ms')).median,
            loss: quantiles(num(m, 'packet_loss_pct')).median,
            jitter: quantiles(num(m, 'jitter_ms')).median,
          };
        }),
      },
      connections: {
        duration: quantiles(num(metrics, 'duration_s')),
        reconnectsPerHour: hours > 0 ? Math.round((reconnects / hours) * 100) / 100 : null,
        withReconnect: metrics.filter((r) => Number(r.reconnects) > 0).length,
        errors: tally(errors),
        mumpeer: tally(metrics.map((r) => r.mumpeer_version), 6),
        mumbot: tally(metrics.map((r) => r.mumbot_version), 6),
      },
      shares: {
        kinds: tally(shares.map((r) => r.kind)),
        codecs: tally(shares.map((r) => r.codec), 6),
        resolutions: tally(shares.map((r) => `${r.width}×${r.height}`), 6),
        fps: tally(shares.map((r) => r.fps), 6).sort((a, b) => Number(a.name) - Number(b.name)),
        encoders: tally(shares.map((r) => r.encoder)),
        dropped: quantiles(num(shares, 'dropped_frames_pct')),
        duration: quantiles(num(shares, 'duration_s')),
      },
    };
  }
}

// ---- routes ----

export interface TelemetryRouteOptions {
  /** Client address for the limits; used for one keyed-hash lookup, never stored or logged. */
  clientIp: (c: Context) => string;
  now?: () => number;
}

/** `POST /install` and `POST /metrics` (mounted at /api/v1/telemetry): the public intake. */
export function telemetryIntakeRoutes(store: Telemetry, opts: TelemetryRouteOptions): Hono {
  const now = opts.now ?? Date.now;
  const installPerDay = new AnonymousRateLimiter(INSTALL_PER_DAY, DAY_MS, now, MAX_LIMIT_KEYS);
  const perMinute = new AnonymousRateLimiter(METRICS_PER_MINUTE, 60_000, now, MAX_LIMIT_KEYS);
  const perDay = new AnonymousRateLimiter(METRICS_PER_DAY, DAY_MS, now, MAX_LIMIT_KEYS);
  const r = new Hono();
  const limit = bodyLimit({ maxSize: TELEMETRY_MAX_BODY, onError: (c) => c.json({ error: 'body too large' }, 413) });

  /** Reads the JSON body after the limit check; answers the error itself when something is off. */
  async function read(c: Context, wait: number): Promise<{ body: unknown } | Response> {
    if (wait > 0) {
      c.header('Retry-After', String(wait));
      return c.json({ error: 'rate limited' }, 429);
    }
    const type = (c.req.header('content-type') ?? '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/json') return c.json({ errors: ['content-type must be application/json'] }, 415);
    try {
      return { body: await c.req.json() };
    } catch {
      return c.json({ errors: ['body is not valid JSON'] }, 400);
    }
  }

  r.post('/install', limit, async (c) => {
    const got = await read(c, installPerDay.check(opts.clientIp(c)));
    if (got instanceof Response) return got;
    const parsed = validateInstall(got.body);
    if (!parsed.ok) return c.json({ errors: parsed.errors }, 400);
    store.addInstall(parsed.value, new Date(now()));
    return c.body(null, 204);
  });

  r.post('/metrics', limit, async (c) => {
    const ip = opts.clientIp(c);
    const got = await read(c, perMinute.check(ip) || perDay.check(ip));
    if (got instanceof Response) return got;
    const parsed = validateMetrics(got.body);
    if (!parsed.ok) return c.json({ errors: parsed.errors }, 400);
    store.addMetrics(parsed.value, new Date(now()));
    return c.body(null, 204);
  });

  const sweep = setInterval(() => {
    installPerDay.sweep();
    perMinute.sweep();
    perDay.sweep();
  }, 10 * 60_000);
  sweep.unref();
  return r;
}

/** Admin API (mounted at /api/admin/telemetry, behind the session and CSRF guards): totals only. */
export function telemetryAdminRoutes(
  store: Telemetry,
  retention: { installDays: number; metricsDays: number },
  now: () => number = Date.now,
): Hono {
  const r = new Hono();
  r.get('/', (c) => {
    const asked = Number(c.req.query('days') ?? 30);
    const days = (SUMMARY_RANGES as readonly number[]).includes(asked) ? asked : 30;
    const by = c.req.query('by');
    const name = c.req.query('name');
    const filter = by && name && by in GROUP_KEYS ? { by, name: name.slice(0, 80) } : null;
    return c.json(store.summary(days, new Date(now()), retention, filter));
  });
  r.get('/raw', (c) => {
    const table = c.req.query('table') ?? 'metrics';
    if (!(table in RAW_TABLES)) return c.json({ error: `table must be one of ${Object.keys(RAW_TABLES).join(', ')}` }, 400);
    const asked = Number(c.req.query('days') ?? 30);
    const days = (SUMMARY_RANGES as readonly number[]).includes(asked) ? asked : 30;
    const offset = Math.floor(Number(c.req.query('offset') ?? 0)) || 0;
    return c.json(store.raw(table as keyof typeof RAW_TABLES, days, new Date(now()), (c.req.query('q') ?? '').slice(0, 64), offset));
  });
  r.get('/groups', (c) => {
    const kind = c.req.query('kind') === 'shares' ? 'shares' : 'voice';
    const dims: readonly string[] = kind === 'voice' ? VOICE_DIMENSIONS : SHARE_DIMENSIONS;
    const by = c.req.query('by') ?? '';
    if (!dims.includes(by)) return c.json({ error: `by must be one of ${dims.join(', ')}` }, 400);
    const asked = Number(c.req.query('days') ?? 30);
    const days = (SUMMARY_RANGES as readonly number[]).includes(asked) ? asked : 30;
    return c.json(store.groups(kind, by, days, new Date(now()), (c.req.query('q') ?? '').slice(0, 64)));
  });
  return r;
}
