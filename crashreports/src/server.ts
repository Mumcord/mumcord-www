import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';
import { loadConfig } from './config.ts';
import { Store } from './db.ts';
import { createApp } from './app.ts';
import { createAnthropic } from './ai.ts';
import { MumbotNotifier } from './mumbot.ts';
import { GithubStats } from './githubstats.ts';
import { SiteFeed } from './site.ts';
import { Reactions } from './reactions.ts';
import { AbuseReports } from './abuse.ts';
import { Telemetry } from './telemetry.ts';

const config = loadConfig();
mkdirSync(config.dataDir, { recursive: true });
const store = new Store(join(config.dataDir, 'crashreports.db'));
const anthropic = config.anthropicApiKey ? createAnthropic(config.anthropicApiKey, config.aiTimeoutMs) : null;

const githubMumbot = new MumbotNotifier({
  url: config.mumbotWebhookUrl,
  token: config.mumbotWebhookToken,
  channel: config.mumbotGithubChannel,
});

const siteFeed = new SiteFeed({
  db: store.db,
  repo: config.githubRepo,
  githubToken: config.githubToken,
  anthropic,
  aiTimeoutMs: config.aiTimeoutMs,
});

const reactions = new Reactions(store.db);
const abuseReports = new AbuseReports(store.db);
const telemetry = new Telemetry(store.db);

const { app } = createApp({
  config,
  store,
  anthropic,
  siteFeed,
  reactions,
  abuseReports,
  telemetry,
  githubMumbot,
  getClientIp: (c, _env) => {
    // Behind Traefik (TRUST_PROXY=1) the proxy appends the real client address as the last
    // X-Forwarded-For entry; earlier entries can be forged by the client. Used only for the
    // in-memory rate limits, never stored; the reaction limit keeps a keyed hash instead of it.
    if (config.trustProxy) {
      const xff = c.req.header('x-forwarded-for');
      const last = xff?.split(',').pop()?.trim();
      if (last) return last;
    }
    return getConnInfo(c as Parameters<typeof getConnInfo>[0]).remote.address ?? 'unknown';
  },
});

if (!config.setupToken && store.signInUserCount() === 0) {
  console.warn('No sign-in method registered and SETUP_TOKEN is not set: the admin UI cannot be set up.');
}
if (!config.totpEncryptionKey) {
  console.warn(
    process.env.TOTP_ENCRYPTION_KEY && !process.env.TOTP_ENCRYPTION_KEY.startsWith('CHANGE_ME')
      ? 'TOTP_ENCRYPTION_KEY is not 32 bytes (hex or base64): password login is off.'
      : 'TOTP_ENCRYPTION_KEY is not set: password login is off, passkeys only.',
  );
}

// Retention: crash reports are deleted REPORT_RETENTION_DAYS and abuse reports ABUSE_REPORT_RETENTION_DAYS
// (both default 90) after they arrive, checked at start and every 6 hours.
const DAY_MS = 86_400_000;
const pruneOld = () => {
  const r = store.prune(new Date(Date.now() - config.reportRetentionDays * DAY_MS));
  if (r.reports || r.sessions || r.invites) {
    console.log(`retention: deleted ${r.reports} reports, ${r.sessions} sessions, ${r.invites} expired invites`);
  }
  const abuse = abuseReports.prune(new Date(Date.now() - config.abuseReportRetentionDays * DAY_MS));
  if (abuse) console.log(`retention: deleted ${abuse} abuse reports`);
  const donated = telemetry.prune(
    new Date(Date.now() - config.telemetryInstallRetentionDays * DAY_MS),
    new Date(Date.now() - config.telemetryMetricsRetentionDays * DAY_MS),
  );
  if (donated) console.log(`retention: deleted ${donated} data donation rows`);
};
pruneOld();
const pruneTimer = setInterval(pruneOld, 6 * 3_600_000);
pruneTimer.unref();

// The reaction limit holds a keyed hash per client and page for 24 hours; drop the expired ones also when nobody clicks.
const reactionSweep = setInterval(() => reactions.sweep(), 10 * 60_000);
reactionSweep.unref();

// Daily GitHub statistics card (GITHUB_ORG, Mumbot configured, GITHUB_STATS not 0).
let githubStats: GithubStats | null = null;
if (config.githubStats && config.githubOrg && githubMumbot.enabled) {
  try {
    githubStats = new GithubStats({
      store,
      mumbot: githubMumbot,
      org: config.githubOrg,
      time: config.githubStatsTime,
      tz: config.githubStatsTz,
      token: config.githubToken,
    });
    githubStats.start();
    console.log(`github stats: ${config.githubOrg} daily at ${config.githubStatsTime} ${config.githubStatsTz}`);
  } catch (e) {
    console.warn(`github stats: off: ${e instanceof Error ? e.message : String(e)}`);
  }
}

const server = serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`crashreports listening on :${info.port} (origin ${config.origin}, AI ${anthropic ? 'on' : 'off'})`);
});

const shutdown = () => {
  githubStats?.stop();
  server.close(() => {
    store.close();
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
