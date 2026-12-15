// The /help/api page: the HTTP API of the service, with ready-to-run examples.
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface Endpoint {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  title: string;
  intro: string;
  /** Shell example; `$ORIGIN` is replaced with the service's origin. */
  example: string;
  answer: string;
  fields?: [string, string][];
  notes?: string[];
}

const INSTALL: Endpoint = {
  id: 'install',
  method: 'POST',
  path: '/api/v1/telemetry/install',
  title: 'Install or update report',
  intro: 'Sent once per install or update by people who switched on "Help improve Mumcord". No ID, so reports from one computer cannot be linked.',
  example: `curl -X POST $ORIGIN/api/v1/telemetry/install \\
  -H 'content-type: application/json' \\
  -d '{"v":1,"app_version":"0.14.0","os":"windows","arch":"x86_64","kind":"update","from_version":"0.13.0"}'`,
  answer: '204 without a body. 400 with {"errors":[…]} when a field is wrong or unknown, 415 for another content type, 413 over 8 KiB, 429 with Retry-After over the limit (5 a day per address).',
  fields: [
    ['v', '1, the version of this format. Required.'],
    ['app_version', 'The Mumcord version, e.g. 0.14.0. Required.'],
    ['os', 'windows, macos, linux or freebsd. Required.'],
    ['arch', 'x86_64 or aarch64. Required.'],
    ['kind', 'install or update. Required.'],
    ['from_version', 'The version before the update. Required for an update, not allowed for an install.'],
  ],
};

const METRICS: Endpoint = {
  id: 'metrics',
  method: 'POST',
  path: '/api/v1/telemetry/metrics',
  title: 'Connection report',
  intro: 'One report per ended connection, only after the ongoing metrics were switched on. Only "system" is required; a value the app does not have is left out.',
  example: `curl -X POST $ORIGIN/api/v1/telemetry/metrics \\
  -H 'content-type: application/json' -d '{
  "v": 1,
  "system": {
    "app_version": "0.14.0", "os": "linux", "os_distro": "Arch Linux", "os_version": "6.17", "arch": "x86_64",
    "cpu": "AMD Ryzen 7", "cpu_model": "AMD Ryzen 7 5800X3D", "ram_gb": 32,
    "gpu": "NVIDIA GeForce RTX 40", "gpu_model": "NVIDIA GeForce RTX 4070 Ti"
  },
  "voice": {
    "transport": "udp", "latency_ms": 11, "total_latency_ms": 125, "packet_loss_pct": 0,
    "jitter_ms": 5, "jitter_buffer_ms": 0, "send_bitrate_kbps": 383, "server_limit_kbps": 558,
    "audio_health": "medium", "audio_issue": "high_cpu", "dropouts": 0, "late_frames": 0,
    "concealed_frames": 0, "processing_avg_ms": 0.1, "processing_max_ms": 10.3, "realtime_audio": true
  },
  "connection": {
    "duration_s": 5400, "reconnects": 1, "error_codes": ["timeout"],
    "mumpeer_version": "0.5.1", "mumbot_version": "0.9.0"
  },
  "shares": [{
    "kind": "screen", "codec": "av1", "width": 1920, "height": 1080, "fps": 60,
    "encoder": "hardware", "dropped_frames_pct": 0.8, "duration_s": 1200
  }]
}'`,
  answer: '204 without a body. Errors as for the install report; the limit is 6 a minute and 100 a day per address.',
  fields: [
    ['system.app_version, .os, .arch', 'As in the install report. Required.'],
    ['system.os_distro', 'The distribution or edition: "Arch Linux", "Ubuntu", "Windows 11 Pro" (letters, digits, space and ._()+/-, at most 48).'],
    ['system.os_version', 'Short version such as 11 or 6.17 (at most 32 characters).'],
    ['system.cpu, system.gpu', 'The series: "AMD Ryzen 7", "NVIDIA GeForce RTX 40" (letters, digits, space and ._()+/-, at most 48).'],
    ['system.cpu_model, system.gpu_model', 'The exact model: "AMD Ryzen 7 5800X3D", "NVIDIA GeForce RTX 4070 Ti" (same characters, at most 64). No serial numbers.'],
    ['system.ram_gb', 'Any amount; stored as the nearest of 2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 256.'],
    ['voice.transport', 'udp or tcp.'],
    ['voice.latency_ms', 'Ping to the server.'],
    ['voice.total_latency_ms', 'Estimated latency from mouth to ear.'],
    ['voice.packet_loss_pct', 'Packet loss in percent, 0 to 100 (stored to 0.1).'],
    ['voice.jitter_ms, voice.jitter_buffer_ms', 'Jitter and the size of the jitter buffer.'],
    ['voice.send_bitrate_kbps, voice.server_limit_kbps', 'Send bitrate and the limit the server sets.'],
    ['voice.audio_health', 'good, medium or poor: the rating the connection info shows.'],
    ['voice.audio_issue', 'Why it is not good, as a code such as high_cpu (a-z, 0-9, _ . -, at most 40).'],
    ['voice.dropouts, .late_frames, .concealed_frames', 'Counters since the connection began.'],
    ['voice.processing_avg_ms, voice.processing_max_ms', 'Audio processing time per block, average and slowest (stored to 0.1).'],
    ['voice.realtime_audio', 'true or false: whether the audio thread got real-time priority.'],
    ['connection.duration_s, .reconnects', 'How long the connection lasted and how often it reconnected.'],
    ['connection.error_codes', 'At most 8 codes such as timeout, never a message text.'],
    ['connection.mumpeer_version, .mumbot_version', 'The versions the server uses, not which server.'],
    ['shares[]', 'At most 8: kind (screen, camera), codec, width, height, fps, encoder (hardware, software), dropped_frames_pct, duration_s. All required per share.'],
  ],
  notes: [
    'Unknown fields are refused with 400 at every level. A name, a server address, a certificate hash or anything about plugins cannot be sent by accident.',
    'Send fire-and-forget: a short timeout, no retries, no queue. Nothing in the answer needs to be read.',
    'The service stores the day of arrival (UTC) and no address, ID or time of day.',
  ],
};

const ADMIN: Endpoint[] = [
  {
    id: 'summary',
    method: 'GET',
    path: '/api/admin/telemetry',
    title: 'Totals of a period',
    intro: 'What the Insights pages show: counts per day, versions and systems, medians and 95th percentiles of the voice numbers, connections and shares.',
    example: `# days: 7, 30 or 90. by + name narrow everything to one group.
curl -b cookies.txt '$ORIGIN/api/admin/telemetry?days=30&by=cpu_model&name=AMD%20Ryzen%207%205800X3D'`,
    answer: 'JSON: filter, days, from, to, retention, totals, previous, perDay[], versions[], os[], arch[], cpu[], gpu[], ram[], updatesFrom[], voice{…}, connections{…}, shares{…}.',
    fields: [['by', 'cpu_model, cpu, gpu_model, gpu, ram, os, os_distro, os_version, app_version, transport, realtime, codec, encoder, resolution, fps, kind, mumpeer, arch'], ['name', 'The group, exactly as the groups call names it.']],
  },
  {
    id: 'groups',
    method: 'GET',
    path: '/api/admin/telemetry/groups',
    title: 'Compare groups, search a model',
    intro: 'The measurements grouped by one property, largest group first. q keeps the groups whose name contains it.',
    example: `curl -b cookies.txt '$ORIGIN/api/admin/telemetry/groups?kind=voice&by=cpu_model&q=x3d&days=30'
curl -b cookies.txt '$ORIGIN/api/admin/telemetry/groups?kind=shares&by=codec&days=90'`,
    answer: 'JSON: groups[] with name, n and the medians (voice: latency, totalLatency, loss, jitter, processing, processingMax, dropoutsPerHour, lateFramesPerHour, notGoodPct, reconnectsPerHour; shares: dropped, droppedP95, duration, hardwarePct), and hidden: how many matching groups have fewer than 5 reports and so no values.',
    fields: [['kind', 'voice (connection reports) or shares.'], ['by', 'voice: cpu_model, cpu, gpu_model, gpu, ram, os, os_distro, os_version, app_version, transport, realtime. shares: codec, encoder, resolution, fps, gpu_model, gpu, cpu_model, cpu, os, os_distro, kind, app_version, mumpeer.'], ['q', 'Optional text, at most 64 characters, case ignored.'], ['days', '7, 30 or 90.']],
  },
  {
    id: 'raw',
    method: 'GET',
    path: '/api/admin/telemetry/raw',
    title: 'Stored rows',
    intro: 'The rows as they are stored, newest day first, 100 per call.',
    example: `curl -b cookies.txt '$ORIGIN/api/admin/telemetry/raw?table=metrics&days=30&q=5800X3D&offset=0'`,
    answer: 'JSON: columns[], rows[], total, offset, page.',
    fields: [['table', 'metrics, shares or installs.'], ['q', 'Optional text, matched against every text column.'], ['offset', 'Where to start, for the next page.'], ['days', '7, 30 or 90.']],
  },
];

const OTHER: [string, string, string][] = [
  ['POST', '/api/v1/reports', 'Crash report of the app: the crash file as text/plain, or JSON. Answers {"id","group"}.'],
  ['POST', '/api/v1/abuse-reports', 'Abuse report from the apps (JSON). Answers {"id","received_at"}.'],
  ['GET · POST', '/api/site/reactions', 'Reaction counter of the mumcord.app pages.'],
  ['GET', '/api/site/…', 'Release and changelog feed for mumcord.app.'],
  ['POST', '/mcp', 'Read-only MCP server for AI clients, with a personal API token.'],
  ['GET', '/healthz', 'Answers {"ok":true}.'],
];

function block(e: Endpoint, origin: string): string {
  const code = e.example.replaceAll('$ORIGIN', origin);
  return `
    <section class="card help-block api" id="${e.id}">
      <h3><span class="verb ${e.method.toLowerCase()}">${e.method}</span> <code>${esc(e.path)}</code></h3>
      <p><strong>${esc(e.title)}.</strong> ${esc(e.intro)}</p>
      <div class="code-wrap"><pre><code id="code-${e.id}">${esc(code)}</code></pre><button type="button" data-copy="code-${e.id}">Copy</button></div>
      <p class="sub"><strong>Answer:</strong> ${esc(e.answer)}</p>
      ${e.fields ? `<table class="mini fields"><thead><tr><th>Field</th><th>Meaning</th></tr></thead><tbody>${e.fields.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` : ''}
      ${e.notes ? `<ul>${e.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
    </section>`;
}

export function apiHelpPage(origin: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>API · Mumcord crash reports</title>
  <link rel="stylesheet" href="/static/style.css">
</head>
<body>
  <header class="top">
    <h1><a href="/">Mumcord</a> <span>API</span></h1>
    <nav><a class="button ghost" href="/">Admin page</a><a class="button ghost" href="/help/mcp">MCP server</a></nav>
  </header>
  <main class="help">
    <h2>API</h2>
    <p>Everything the service takes and gives over HTTP. The base address is <code>${esc(origin)}</code>.</p>
    <h3>Data donation: what the app sends</h3>
    <p>The receiving side of "Help improve Mumcord" (Mumcord issue 908). Public, no sign-in. Install and update reports are
      kept 365 days, connection reports and shares 90 days.</p>
    ${block(INSTALL, origin)}
    ${block(METRICS, origin)}
    <h3>Data donation: reading it</h3>
    <p>For the signed-in team: these calls need the session cookie of the admin page, and they are what the Insights pages use.</p>
    ${ADMIN.map((e) => block(e, origin)).join('')}
    <h3>The other endpoints</h3>
    <section class="card help-block">
      <table class="mini fields"><thead><tr><th>Call</th><th>What it does</th></tr></thead><tbody>
        ${OTHER.map(([m, p, t]) => `<tr><td>${esc(m)} ${esc(p)}</td><td>${esc(t)}</td></tr>`).join('\n        ')}
      </tbody></table>
      <p class="sub">The README of the service describes each of them in full.</p>
    </section>
  </main>
  <div id="toast" role="status"></div>
  <script src="/static/help.js"></script>
</body>
</html>
`;
}
