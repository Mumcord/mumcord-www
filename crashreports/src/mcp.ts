import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { STATUSES, type GroupRow, type ReportRow, type Store } from './db.ts';
import { redactHome } from './fingerprint.ts';
import { FILTER_DIMENSIONS, RAW_TABLES, SHARE_DIMENSIONS, SUMMARY_RANGES, VOICE_DIMENSIONS, type Telemetry } from './telemetry.ts';

/**
 * Read-only MCP server over the crash data and the data donation (Insights). Stateless Streamable HTTP: every POST gets its own
 * server and transport, so nothing is kept between requests. There are no write tools.
 */

export interface McpOptions {
  store: Store;
  /** Public origin, for links to the admin page. */
  origin: string;
  version: string;
  now?: () => number;
  /** Data donation store; without it the insights tools are left out. */
  telemetry?: Telemetry;
  /** Retention of the data donation in days, reported with the summary. */
  telemetryRetention?: { installDays: number; metricsDays: number };
}

const json = (data: unknown): CallToolResult => ({ content: [{ type: 'text', text: JSON.stringify(data) }] });
const fail = (message: string): CallToolResult => ({ isError: true, content: [{ type: 'text', text: message }] });
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

const titleOf = (g: GroupRow): string => g.ai?.title || redactHome(g.message);

function groupSummary(g: GroupRow, origin: string) {
  return {
    id: g.id,
    title: titleOf(g),
    kind: g.kind,
    status: g.status,
    severity: g.ai?.severity ?? null,
    component: g.ai?.component || null,
    count: g.count,
    first_seen: g.first_seen,
    last_seen: g.last_seen,
    versions: g.versions,
    issue_url: g.issue_url,
    url: `${origin}/#/groups/${encodeURIComponent(g.id)}`,
  };
}

function reportMeta(r: ReportRow) {
  return {
    id: r.id,
    created_at: r.created_at,
    app_version: r.app_version,
    os: r.os,
    os_version: r.os_version,
    arch: r.arch,
    kind: r.kind,
    signal: r.signal,
    thread: r.thread,
    uptime: r.uptime,
  };
}

export function buildMcpServer(opts: McpOptions): McpServer {
  const { store, origin } = opts;
  const now = opts.now ?? Date.now;
  const server = new McpServer(
    { name: 'mumcord-crashes', version: opts.version },
    {
      instructions:
        'Read-only access to Mumcord crash reports. Crashes are grouped by fingerprint; start with list_crash_groups or crash_stats, ' +
        'then get_crash_group for details and get_crash_report for one report. Reports are kept 90 days and at most 50 per group, ' +
        'so counts from reports can be lower than the group total. The insights_* tools read the anonymous data donation of the app ' +
        '(installs, voice quality, screen and camera shares): insights_summary for totals, insights_groups to compare hardware, ' +
        'systems, codecs or versions, insights_raw for single reports. Groups with fewer than 5 reports carry no averages.',
    },
  );

  server.registerTool(
    'list_crash_groups',
    {
      title: 'List crash groups',
      description:
        'Lists crash groups (crashes with the same fingerprint), most recently seen first. Each entry has id, title (AI title or the ' +
        'crash cause), kind, status, AI severity and component, total count, first/last seen, the app versions it was seen in, ' +
        'the GitHub issue URL and a link to the admin page. All filters are optional and combined with AND.',
      inputSchema: {
        status: z.enum(STATUSES).optional().describe('Triage status: new, triaged, fixed or ignored'),
        query: z.string().max(200).optional().describe('Text search in the cause, top frames, AI analysis and group id'),
        version: z.string().max(60).optional().describe('Only groups seen in this exact app version, e.g. "0.7.1"'),
        kind: z.string().max(40).optional().describe('"panic", "signal", or a full kind such as "signal SIGSEGV"'),
        component: z.string().max(80).optional().describe('AI component, e.g. "audio" (case-insensitive)'),
        since: z.iso.datetime({ offset: true }).or(z.iso.date()).optional().describe('ISO date or date-time; only groups last seen at or after it'),
        limit: z.number().int().min(1).max(100).default(25).describe('Maximum number of groups (1-100, default 25)'),
      },
      annotations: { title: 'List crash groups', ...READ_ONLY },
    },
    async (a) => {
      const since = a.since ? new Date(a.since).toISOString() : undefined;
      const groups = store.searchGroups({ status: a.status, q: a.query, version: a.version, kind: a.kind, component: a.component, since, limit: a.limit });
      return json({ count: groups.length, groups: groups.map((g) => groupSummary(g, origin)) });
    },
  );

  server.registerTool(
    'get_crash_group',
    {
      title: 'Get crash group',
      description:
        'One crash group by id: kind, cause, top app frames, versions, OS list, status, counts, issue URL, the AI analysis ' +
        '(summary, likely cause, suspect location, fix hint, labels) if there is one, and the metadata of the latest 10 reports ' +
        '(no raw text or logs; use get_crash_report for one report).',
      inputSchema: { id: z.string().min(1).max(128).describe('Group id (the sha256 fingerprint from list_crash_groups)') },
      annotations: { title: 'Get crash group', ...READ_ONLY },
    },
    async ({ id }) => {
      const g = store.getGroup(id);
      if (!g) return fail(`No crash group with id ${id}`);
      const ai = g.ai
        ? {
            title: g.ai.title,
            summary: g.ai.summary,
            likely_cause: g.ai.likely_cause,
            suspect_location: g.ai.suspect_location,
            fix_hint: g.ai.fix_hint,
            severity: g.ai.severity,
            component: g.ai.component,
            labels: g.ai.suggested_labels,
            analyzed_at: g.ai_at,
          }
        : null;
      return json({
        ...groupSummary(g, origin),
        cause: redactHome(g.message),
        top_frames: g.top_frames,
        os_list: g.os_list,
        weak_fingerprint: g.weak,
        ai_status: g.ai_status,
        ai,
        latest_reports: store.latestReports(g.id, 10).map(reportMeta),
      });
    },
  );

  server.registerTool(
    'get_crash_report',
    {
      title: 'Get crash report',
      description:
        'One crash report by id, parsed: version, OS, arch, kind, thread, cause, uptime, what was running, system details and the ' +
        'backtrace. The raw uploaded text is included only with include_raw=true; the last log lines and the user note only with ' +
        'include_logs=true.',
      inputSchema: {
        id: z.string().min(1).max(128).describe('Report id (from get_crash_group latest_reports)'),
        include_raw: z.boolean().default(false).describe('Also return the raw crash file text (default false)'),
        include_logs: z.boolean().default(false).describe('Also return the last log lines and the user note (default false)'),
      },
      annotations: { title: 'Get crash report', ...READ_ONLY },
    },
    async ({ id, include_raw, include_logs }) => {
      const r = store.getReport(id);
      if (!r) return fail(`No crash report with id ${id} (reports are deleted after 90 days)`);
      return json({
        ...reportMeta(r),
        group_id: r.group_id,
        crash_time: r.crash_time,
        cause: redactHome(r.message),
        running: r.running,
        system: r.system,
        backtrace: r.backtrace,
        ...(include_logs ? { log_tail: r.log_tail, user_note: r.user_note } : {}),
        ...(include_raw ? { raw: r.raw } : {}),
      });
    },
  );

  server.registerTool(
    'crash_stats',
    {
      title: 'Crash statistics',
      description:
        'Report counts over the last N days: total, per day (UTC), top 10 groups, per app version, per OS and per AI component. ' +
        'Counts only stored reports (kept 90 days, at most 50 per group).',
      inputSchema: { days: z.number().int().min(1).max(365).default(30).describe('Window in days (1-365, default 30)') },
      annotations: { title: 'Crash statistics', ...READ_ONLY },
    },
    async ({ days }) => json(store.crashStats(days, new Date(now()))),
  );

  const telemetry = opts.telemetry;
  if (telemetry) {
    const retention = opts.telemetryRetention ?? { installDays: 365, metricsDays: 90 };
    const days = z
      .union(SUMMARY_RANGES.map((d) => z.literal(d)) as [z.ZodLiteral<number>, z.ZodLiteral<number>, ...z.ZodLiteral<number>[]])
      .default(30)
      .describe(`Window in days: ${SUMMARY_RANGES.join(', ')} (default 30)`);

    server.registerTool(
      'insights_summary',
      {
        title: 'Insights summary',
        description:
          'Totals of the anonymous data donation over the last 7, 30 or 90 days: installs and updates, app versions, systems, ' +
          'hardware, voice quality (ping, loss, jitter, latency, audio health), connections and screen/camera shares, with the ' +
          'numbers per day. With by and name the summary covers only reports of that one group, e.g. by="gpu", name="NVIDIA RTX 40".',
        inputSchema: {
          days,
          by: z.enum(FILTER_DIMENSIONS as [string, ...string[]]).optional().describe('Field to narrow by; needs name'),
          name: z.string().min(1).max(80).optional().describe('Value of that field, as insights_groups returns it'),
        },
        annotations: { title: 'Insights summary', ...READ_ONLY },
      },
      async (a) => {
        if (!!a.by !== !!a.name) return fail('by and name go together: give both or neither');
        return json(telemetry.summary(a.days, new Date(now()), retention, a.by && a.name ? { by: a.by, name: a.name } : null));
      },
    );

    server.registerTool(
      'insights_groups',
      {
        title: 'Insights groups',
        description:
          'Compares groups of reports: kind "voice" (connection reports: ping, total latency, loss, jitter, audio health) by ' +
          `${VOICE_DIMENSIONS.join(', ')}; kind "shares" (screen and camera shares: dropped frames, length, hardware encoding) by ` +
          `${SHARE_DIMENSIONS.join(', ')}. query keeps only groups whose name contains the text.`,
        inputSchema: {
          kind: z.enum(['voice', 'shares']).describe('"voice" for connection reports, "shares" for screen and camera shares'),
          by: z.string().max(40).describe('Field to group by; the allowed fields depend on kind'),
          days,
          query: z.string().max(64).optional().describe('Text the group name must contain, e.g. "Ryzen 7"'),
        },
        annotations: { title: 'Insights groups', ...READ_ONLY },
      },
      async (a) => {
        const dims: readonly string[] = a.kind === 'voice' ? VOICE_DIMENSIONS : SHARE_DIMENSIONS;
        if (!dims.includes(a.by)) return fail(`by must be one of ${dims.join(', ')} for kind ${a.kind}`);
        return json(telemetry.groups(a.kind, a.by, a.days, new Date(now()), a.query ?? ''));
      },
    );

    server.registerTool(
      'insights_raw',
      {
        title: 'Insights raw rows',
        description:
          'Single stored reports of the data donation, newest first, 100 per page: table "metrics" (connection reports), "shares" ' +
          'or "installs". The rows hold no names, servers, addresses or IDs; only the day a report arrived is stored.',
        inputSchema: {
          table: z.enum(Object.keys(RAW_TABLES) as [keyof typeof RAW_TABLES, ...(keyof typeof RAW_TABLES)[]]).default('metrics').describe('metrics, shares or installs'),
          days,
          query: z.string().max(64).optional().describe('Text search over the row'),
          offset: z.number().int().min(0).default(0).describe('Rows to skip, for the next page'),
        },
        annotations: { title: 'Insights raw rows', ...READ_ONLY },
      },
      async (a) => json(telemetry.raw(a.table, a.days, new Date(now()), a.query ?? '', a.offset)),
    );
  }

  return server;
}

/** Handles one POST /mcp request (stateless, JSON responses). */
export async function handleMcpRequest(req: Request, opts: McpOptions): Promise<Response> {
  const server = buildMcpServer(opts);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  try {
    await server.connect(transport);
    return await transport.handleRequest(req);
  } finally {
    // JSON mode: the response is complete here, so the per-request server can go.
    await server.close().catch(() => {});
  }
}
