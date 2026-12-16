# Mumcord crash reports

A small service that receives crash reports from the Mumcord desktop app (only sent with the
user's consent) and abuse reports from the Mumcord apps, groups the crash reports, and gives the maintainers a protected admin page (passkey, or
password plus authenticator app) with
GitHub issue creation and an optional AI pre-analysis by Claude Haiku.

Production: `https://crash.mumcord.app`, behind Traefik as the TLS proxy.

- Node 24 runs the TypeScript directly (type stripping), no build step.
- Hono + `@hono/node-server`, SQLite via the built-in `node:sqlite`. No native modules.
- Admin login with passkeys (`@simplewebauthn/server` and `@simplewebauthn/browser`), or with
  username + password and a mandatory TOTP second factor (`node:crypto`; QR codes rendered
  server-side by the `qrcode` package).

## Layout

```
src/server.ts       entry point (env, SQLite file, HTTP server)
src/app.ts          routes: ingest, auth, admin API, static UI
src/report.ts       parser for the plain-text crash file
src/validate.ts     JSON variant of the ingest body
src/fingerprint.ts  grouping key: kind/signal + cause + top app frames
src/source.ts       file:line extraction and snippet fetching from GitHub
src/ai.ts           Claude Haiku analysis (structured JSON output)
src/github.ts       issue body and GitHub REST call
src/mumbot.ts       channel card through the Mumbot webhook
src/auth.ts         WebAuthn, sessions, CSRF guard
src/mcp.ts          read-only MCP server (POST /mcp)
src/mcphelp.ts      client setup snippets and the /help/mcp page
src/abuse.ts        abuse reports: intake, storage, channel card, admin API
src/reactions.ts    reaction counter of the mumcord.app pages (/api/site/reactions)
src/telemetry.ts    optional data donation of the app: intake, storage, totals, groups and raw rows for the Insights tab
src/apihelp.ts      the /help/api page
src/ratelimit.ts    in-memory rate limiters, one of them keyed by a hash instead of the address
src/db.ts           SQLite schema and queries
src/githuboverview.ts open issues and pull requests of the organisation for the GitHub tab
public/             admin UI (plain HTML/CSS/JS; insights.js draws the Insights tab, github.js the GitHub tab, fonts/ holds the site's typefaces)
test/               node:test tests, test/fixtures/ holds real crash files
```

## Environment

| Variable | Default | Meaning |
|---|---|---|
| `RP_ID` | host of `ORIGIN` | WebAuthn relying party ID, `crash.mumcord.app` in production |
| `ORIGIN` | `http://localhost:8787` | Public origin of the admin page, `https://crash.mumcord.app` in production |
| `SETUP_TOKEN` | (none) | Allows creating the first user at `/setup?token=…` |
| `TOTP_ENCRYPTION_KEY` | (none) | 32-byte key (base64 or hex) that encrypts the TOTP secrets (AES-256-GCM). Generate with `openssl rand -base64 32`. Unset (or `CHANGE_ME…`): password login is off, passkeys only |
| `PORT` | `8787` | Listen port |
| `DATA_DIR` | `./data` (`/data` in Docker) | Location of `crashreports.db` |
| `COOKIE_SECURE` | `1` if `ORIGIN` is https | Set `0` only for plain-http local testing |
| `TRUST_PROXY` | `0` | `1` behind Traefik: use the last `X-Forwarded-For` entry as the client address for the rate limit |
| `RATE_LIMIT_PER_MINUTE` | `10` | Reports per client address and minute |
| `MCP_RATE_LIMIT_PER_MINUTE` | `60` | MCP requests per API token and minute |
| `SITE_ORIGINS` | `https://mumcord.app` | Origins whose pages may use the reaction counter, comma-separated. Leave the default in production; a local service takes the Astro dev server with `https://mumcord.app,http://localhost:4321`. See "Reaction counter" |
| `REPORT_RETENTION_DAYS` | `90` | Reports are deleted this many days after they arrive |
| `ABUSE_REPORT_RETENTION_DAYS` | `90` | Abuse reports (email included) are deleted this many days after they arrive |
| `TELEMETRY_INSTALL_RETENTION_DAYS` | `365` | Install and update reports of the data donation are deleted after this many days |
| `TELEMETRY_METRICS_RETENTION_DAYS` | `90` | Measurements of the data donation are deleted after this many days |
| `GITHUB_REPO` | `Mumcord/mumcord` | Repo for issues and source snippets |
| `GITHUB_TOKEN` | (none) | Needed for "Create GitHub issue" (Issues: write). Also used for source fetches and code search |
| `ANTHROPIC_API_KEY` | (none) | Enables the AI analysis |
| `AI_INCLUDE_SOURCE` | `1` | Fetch source snippets from the public repo for the AI prompt |
| `AI_INCLUDE_LOGS` | `0` | `1` also sends the last log lines and the user note to Anthropic |
| `AI_TIMEOUT_MS` | `30000` | Timeout per AI request |
| `MUMBOT_WEBHOOK_URL` | (none) | Mumbot webhook `POST /message` URL, e.g. `http://mumbot:8080/message`. See "Mumbot webhook" |
| `MUMBOT_WEBHOOK_TOKEN` | (none) | Mumbot API key (a `[[keys]]` entry), sent as `X-API-Key` |
| `MUMBOT_CHANNEL` | (none) | Channel id (e.g. `42`), or its name, looked up once through Mumbot's `GET /channels` |
| `MUMBOT_GITHUB_CHANNEL` | `MUMBOT_CHANNEL` | Channel for the GitHub cards (webhook and daily statistics) |
| `GITHUB_WEBHOOK_SECRET` | (none) | Secret of the GitHub organisation webhook; without it `POST /api/github/webhook` answers 404. See "GitHub webhook" |
| `GITHUB_ORG` | `Mumcord` | Organisation for the daily statistics and the GitHub tab; empty turns both off |
| `GITHUB_CORE_TEAM` | empty | Extra logins, comma separated, that count as core team in the GitHub tab |
| `GITHUB_STATS` | `1` | `0` turns the daily statistics off |
| `GITHUB_STATS_TIME` | `22:00` | Local time of the daily statistics card (`HH:MM`) |
| `GITHUB_STATS_TZ` | `Europe/Berlin` | IANA time zone of `GITHUB_STATS_TIME`; daylight saving time is followed |

## Setup

```sh
cd crashreports
npm ci
npm test            # node:test, no network
npm run typecheck
SETUP_TOKEN=dev-token COOKIE_SECURE=0 TOTP_ENCRYPTION_KEY=$(openssl rand -base64 32) npm start
# open http://localhost:8787/setup?token=dev-token, choose a username and a passkey or a password
```

In production (Docker, see `Dockerfile`):

1. Build and run the image with a volume on `/data` and `RP_ID=crash.mumcord.app`,
   `ORIGIN=https://crash.mumcord.app`, `TRUST_PROXY=1` and a random `SETUP_TOKEN`
   (`openssl rand -hex 24`), plus `TOTP_ENCRYPTION_KEY` (`openssl rand -base64 32`) if password
   login is wanted. Keep that key with the other secrets: without it the stored TOTP secrets
   cannot be read and every password user needs a reset. Route `crash.mumcord.app` to port 8787
   in Traefik.
2. Open `https://crash.mumcord.app/setup?token=<SETUP_TOKEN>`, choose a username and either a
   passkey or a password + authenticator app. After that the setup page is closed; the token
   cannot create more users.
3. Signed in, open "People & sign-in" to manage your own sign-in or to invite someone
   (see [Inviting people](#inviting-people)). Sessions last 7 days
   (HttpOnly, Secure, SameSite=Strict cookie; the token is stored only as a hash).
4. Optionally remove `SETUP_TOKEN` from the environment.

Crawlers are kept out: `/robots.txt` forbids every path, and every answer carries
`X-Robots-Tag: noindex, nofollow, noarchive`.

The service never reads `X-Forwarded-Proto`: `ORIGIN` is fixed, and WebAuthn and the cookie
flags derive from it. `X-Forwarded-For` is only used with `TRUST_PROXY=1`, only for the
in-memory rate limit, and never stored.

## Ingest

`POST https://crash.mumcord.app/api/v1/reports`. The app uploads its crash file unchanged:

```sh
curl -sS https://crash.mumcord.app/api/v1/reports \
  -H 'Content-Type: text/plain; charset=utf-8' \
  --data-binary @crash-1794001864.txt
# {"id":"…","group":"<sha256 fingerprint>"}
```

The file starts with `Mumcord crash report`, then `key: value` header lines (`version`, `os`,
`time`, `kind` such as `panic` or `signal SIGSEGV`, `thread`, `cause`, `uptime`), then the sections
`running:`, `system:`, `backtrace:` (optional) and `last log lines:`. The raw text is stored as-is
and shown as "Raw report" in the admin page.

A JSON body (`Content-Type: application/json`) is accepted too, with `app_version`, `os`,
`os_version`, `arch`, `kind` (panic|crash|hang), `message`, `backtrace` and optional `log_tail`,
`user_note`, `install_id`. Unknown fields are rejected.

Limits: 256 KB per body, 10 reports per minute per client address. Responses: `201`, `400`
(invalid), `413` (too large), `415` (wrong content type), `429` (rate limited, with `Retry-After`).

### Grouping

The fingerprint is sha256 over:

- the kind, or `signal <NAME>` for signals,
- the cause with ` at <path>:<line>`, numbers, addresses and paths stripped,
- the top 5 app frames (symbol + repo path, no line numbers). App frames are those whose `at`
  path is repo-relative (`./crates/…`, `./src-tauri/…`, `./src/…`, or a CI build path such as
  `/home/runner/work/mumcord/mumcord/…`). Toolchain frames (`/rustc/…`), crates from the cargo
  registry, `<unknown>` and the panic hook `crates/engine/src/crash.rs` are skipped.

A signal without a backtrace gets a weak fingerprint: signal + thread + module of the last log
line (e.g. `mumcord_engine::screen_share`). The admin page marks such groups as "weak".

For useful frame locations, release builds should keep line tables:

```toml
[profile.release]
debug = "line-tables-only"
```

## Abuse reports

`POST https://crash.mumcord.app/api/v1/abuse-reports`: a person or a chat message reported from
the Mumcord apps (the iOS app first, the desktop in 0.13.0). The contract is section 5 of
`specs/29-reporting-specification.md` in Mumcord/mumcord:

```sh
curl -sS https://crash.mumcord.app/api/v1/abuse-reports -H 'Content-Type: application/json' -d '{
  "v": 1, "reason": "harassment", "comment": null, "email": null,
  "server": {"host": "voice.example.org", "port": 64738, "name": "Example Voice"},
  "channel": "Lobby",
  "target": {"name": "SomeUser", "cert_hash": null, "registered": false, "comment": null},
  "message": {"text": "The reported message", "sent_at": "2026-12-08T09:58:12Z", "chat": "channel"},
  "truncated": false,
  "client": {"app": "mumcord-mobile", "version": "0.2.0", "platform": "ios", "os_version": "18.2"}
}'
# {"id":"7KQ2XD","received_at":"2026-12-08T10:15:00Z"}
```

- `id` is 6 characters of Crockford base32 (no `I`, `L`, `O`, `U`); the app shows it as the
  report number.
- Validation in `src/abuse.ts`: unknown fields (also inside `server`, `target`, `message`,
  `client`) are rejected, optional fields may be `null` or left out, empty strings are refused.
  Lengths count Unicode code points. Free text (comments, message) may hold line breaks but no
  other control characters; single-line fields hold none.
- Limits: 16 KiB per body, 3 reports per minute and 20 per day per client address (a keyed hash
  in memory, as for the reaction counter). Responses: `201`, `400` `{"errors":[…]}`, `413`, `415`
  (not JSON), `429` with `Retry-After`.
- Each new report posts a card to `MUMBOT_CHANNEL`: "New abuse report ‹id› · ‹reason› · ‹server
  host›" with a link to `#/abuse/<id>`. Never the comment, texts, names, certificate hash or email.
- The admin page has an "Abuse reports" tab: list (newest first, status filter, count of open
  reports), detail with every field, status (open / in progress / closed), an internal note, and
  "Reply by email" when the reporter gave an address. Status and note record who changed them and
  when. API: `GET /api/admin/abuse-reports[?status=]`, `GET` and `PATCH /api/admin/abuse-reports/<id>`
  (`{"status": …, "note": …}`).
- Reports are deleted `ABUSE_REPORT_RETENTION_DAYS` (default 90) after they arrive. They are not
  sent to Anthropic, GitHub or the MCP server.

## Data donation ("Help improve Mumcord")

The receiving side of Mumcord issue 908: people who switch on "Help improve Mumcord" in the app send
anonymous measurements. It is off by default in the app, and the app works the same without it.

Two public endpoints, both `POST` with `content-type: application/json`, at most 8 KiB, answer
`204` without a body:

```sh
# once per install or update (from_version only for an update)
curl -X POST https://crash.mumcord.app/api/v1/telemetry/install -H 'content-type: application/json' \
  -d '{"v":1,"app_version":"0.14.0","os":"windows","arch":"x86_64","kind":"update","from_version":"0.13.0"}'

# one per ended connection, only after the ongoing metrics were switched on
curl -X POST https://crash.mumcord.app/api/v1/telemetry/metrics -H 'content-type: application/json' -d '{
  "v": 1,
  "system": {"app_version":"0.14.0","os":"linux","os_distro":"Arch Linux","os_version":"6.17","arch":"x86_64",
             "cpu":"AMD Ryzen 7","cpu_model":"AMD Ryzen 7 5800X3D","ram_gb":32,
             "gpu":"NVIDIA GeForce RTX 40","gpu_model":"NVIDIA GeForce RTX 4070 Ti"},
  "voice": {"transport":"udp","latency_ms":11,"total_latency_ms":125,"packet_loss_pct":0,"jitter_ms":5,
            "jitter_buffer_ms":0,"send_bitrate_kbps":383,"server_limit_kbps":558,
            "audio_health":"medium","audio_issue":"high_cpu","dropouts":0,"late_frames":0,
            "concealed_frames":0,"processing_avg_ms":0.1,"processing_max_ms":10.3,"realtime_audio":true},
  "connection": {"duration_s":5400,"reconnects":1,"error_codes":["timeout"],
                 "mumpeer_version":"0.5.1","mumbot_version":"0.9.0"},
  "shares": [{"kind":"screen","codec":"av1","width":1920,"height":1080,"fps":60,
              "encoder":"hardware","dropped_frames_pct":0.8,"duration_s":1200}]
}'
```

| Field | Values |
|---|---|
| `v` | `1`, the version of this format |
| `os`, `arch` | `windows`, `macos`, `linux`, `freebsd`; `x86_64`, `aarch64` |
| `kind` (install) | `install` or `update`; an update needs `from_version` |
| `system.cpu`, `system.gpu` | The series: `AMD Ryzen 7`, `NVIDIA GeForce RTX 40` (letters, digits, space and `._()+/-`, at most 48) |
| `system.cpu_model`, `system.gpu_model` | The exact model: `AMD Ryzen 7 5800X3D`, `NVIDIA GeForce RTX 4070 Ti` (same characters, at most 64), never a serial number |
| `system.ram_gb` | Any amount; stored as the nearest of 2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 256 |
| `system.os_distro` | The distribution or edition: `Arch Linux`, `Ubuntu`, `Windows 11 Pro` (same characters as the series, at most 48) |
| `system.os_version` | Short version such as `11` or `6.17` (at most 32 characters) |
| `voice.*` | The numbers of the app's connection info: ping, estimated total latency, packet loss, jitter, jitter buffer, send bitrate, server limit, dropouts, late and bridged frames, audio processing (average and slowest block), `transport` (`udp`, `tcp`), `audio_health` (`good`, `medium`, `poor`), `audio_issue` (a code such as `high_cpu`) and `realtime_audio` |
| `connection.error_codes` | At most 8 codes such as `timeout` (a-z, 0-9, `_ . -`, at most 40 characters), never a message text |
| `connection.mumpeer_version`, `.mumbot_version` | The versions the server uses, not which server |
| `shares[]` | At most 8 per report: `kind` (`screen`, `camera`), `codec`, `width`, `height`, `fps`, `encoder` (`hardware`, `software`), `dropped_frames_pct`, `duration_s` |

Only `system` is required in a metrics report; a field the app does not know is left out.
**Unknown fields are refused with 400**, at every level, so a name, a server address, a certificate
hash or anything about plugins cannot be sent by accident: the list in `src/telemetry.ts` has to
change first.

What the service keeps and does not keep:

- No address, no ID per install or report, and only the **day** of arrival (UTC), not the time.
  Reports cannot be linked to each other. Shares are stored apart from the report they came with;
  they keep the processor and graphics card family and the relay version.
- Numbers are rounded on arrival and RAM is set to a common size, whatever the app sent.
- Limits per client address (a keyed hash held in memory, never stored): 5 install reports a day,
  6 metrics reports a minute and 100 a day. Over the limit: `429` with `Retry-After`.
- Install and update reports are deleted after `TELEMETRY_INSTALL_RETENTION_DAYS` (default 365),
  measurements after `TELEMETRY_METRICS_RETENTION_DAYS` (default 90), checked at start and every
  6 hours.

The app must send fire-and-forget (short timeout, no retries, no queue), as the issue says; nothing
here needs an answer to be read.

The **GitHub** tab (`#/github`) lists the open issues and pull requests of every repository of
`GITHUB_ORG`, read with one search (`org:<org> is:open archived:false`) through
`GET /api/admin/github/overview` and kept for five minutes (`?refresh=1` reads again, at most every
30 seconds). Each item is marked as coming from the core team, a bot or from outside. Core team means:
GitHub names the author as owner, member or collaborator of the repository, the login is a member of
the organisation that `GITHUB_TOKEN` can see, or it is listed in `GITHUB_CORE_TEAM`. Items from outside
get a list of their own at the top and are counted next to the tab; every list has the newest item on top. Private repositories appear only
when the token can read them.

The **Insights** tab of the admin page has one page per topic (`#/insights/overview`, `voice`,
`connections`, `sharing`, `hardware`, `systems`, `compare`, `raw`) for the last 7, 30 or 90 days. All calls
need the session:

- `GET /api/admin/telemetry?days=30` gives the totals: installs and updates per day, versions and
  systems, medians and 95th percentiles of the voice numbers, the audio rating, connections and
  shares. With `by=cpu_model&name=AMD%20Ryzen%207%205800X3D` (any grouping below) it gives the same
  for the reports of that one group; the page does this when a name is clicked.
- `GET /api/admin/telemetry/groups?kind=voice&by=cpu_model&q=x3d` compares groups and is the model
  search: the measurements per processor or graphics card model or series, memory, system, app
  version, transport (`kind=voice`), or per codec, encoder, resolution, frame rate, hardware and
  relay version (`kind=shares`). A group with fewer than 5 reports gets no values, it is only
  counted in `hidden`.
- `GET /api/admin/telemetry/raw?table=metrics&q=…&offset=0` lists the stored rows as they are
  (`metrics`, `shares`, `installs`), 100 per call.

`/help/api` shows all of this with examples to copy. Like `/help/mcp` it needs a session; without
one it leads to the sign-in page.

**Differs from the issue:** the issue asks for hardware by series only, so that a combination of
values does not single out a computer. The exact model was added on the maintainer's request, to
find problems of one model. The app's "Show what's sent" and PRIVACY.md have to say so.

## Admin page

Group list with search, status filter (new / triaged / fixed / ignored), count, last seen and
versions. The detail view shows the AI analysis, the latest 20 reports with message, backtrace,
running/system context, log lines and raw report, a status selector, and delete buttons. At most
50 reports are kept per group.

All `/api/admin/*` routes need a session (401 otherwise). State-changing requests must send the
header `x-crashreports-csrf: 1` and, if the browser sends an `Origin`, it must equal `ORIGIN`.

### Users and sign-in

Every person is a user (username, unique and not case-sensitive; 2–40 letters, digits and
`. _ - @`). A user can sign in with passkeys, with a password + authenticator app, or both.
Databases from before users existed are migrated on start: each passkey becomes a user of its
own, named after the passkey (`first passkey` becomes `first-passkey`; duplicates get `-2`, …),
and its open sessions stay valid.

**Password policy** (checked by the server; the form shows the same checks live): 12 to 256
characters, at least one uppercase letter, one lowercase letter, one digit and one special
character (anything that is not a letter or digit, a space counts), must not contain the
username, and must not be on a small built-in list of very common passwords. Passwords are hashed
with scrypt (N=2^15, r=8, p=1, 16-byte salt, 64-byte key); the parameters are stored with the
hash.

**Authenticator app (TOTP, mandatory with a password):** RFC 6238, SHA-1, 6 digits, 30 seconds;
any common app works. Enrollment shows a QR code and the secret as text and is completed only
after the first valid code. Codes from one step before or after are accepted (clock drift); a
code is accepted only once. The secret is stored encrypted with AES-256-GCM under
`TOTP_ENCRYPTION_KEY`.

**Signing in with a password:** username and password first, then the 6-digit code (or a
recovery code). The second step lives on the server for 5 minutes and allows 5 attempts; only
after both steps a session is issued. Errors are generic ("Username or password is wrong"), and
unknown usernames take the same scrypt time. Failed passwords and codes count per account: after
5 failures in a row the account is locked for 1 minute, then 2, 4, … at most 1 hour; a complete
sign-in resets the counter. The sign-in routes also have a per-address rate limit of
`RATE_LIMIT_PER_MINUTE`. Failures are logged with the username only, never a password or code.

**Recovery:** enrollment creates 10 one-time recovery codes (`xxxxx-xxxxx`), shown once with a
download as `.txt`; only their SHA-256 hashes are stored. A recovery code works once in place of
the app code. Lost the app and the codes? Another admin resets your password + 2FA in "People &
sign-in" (this ends your sessions) and sends you an invite link for your account; through it you
set a new password and app, or register a passkey. If nobody else can sign in, there is no reset
through the UI: keep your recovery codes.

**"People & sign-in"** lists every user with their passkeys, whether password + 2FA is set up
and how many recovery codes are left. Under "My sign-in" you can:

- change your password (needs the current password and a code; your other sessions end),
- set up password + authenticator app if you only have passkeys, or add a passkey,
- regenerate the recovery codes (needs a code; the old ones stop working),
- reset the authenticator app (needs a current code or a recovery code; enrolls a new secret and
  ends your other sessions).

Any admin can delete other users and reset another user's password + 2FA; both end that user's
sessions right away. The last user who can still sign in (and the last way to sign in to the
service) can never be removed.

### Inviting people

Signed in, open "People & sign-in", enter an optional label (e.g. "Alex"), pick how long the link
stays valid (1 hour, 24 hours by default, or 7 days) and create the invite. The link
`<ORIGIN>/invite#<token>` is shown once with a copy button; send it over a private channel.

- The token is 32 random bytes and sits in the URL fragment, so it never reaches server or proxy
  logs. The invite page sends it only in request bodies; the server stores only its SHA-256 hash.
- The invitee opens the link, chooses a username and either registers a passkey (named after
  the label by default) or sets a password and enrolls the authenticator app. The invite is
  marked used in the same transaction that creates the user, so it works once. After that the
  invitee is signed in.
- An invite can also be created for an existing user without sign-in (after a reset); it then
  restores sign-in for that user instead of creating a new one.
- Expired, used and revoked links show a clear error. Open invites can be revoked; expired ones are
  deleted by the retention job. The invite routes and `/setup` share a rate limit of
  `RATE_LIMIT_PER_MINUTE` per client address.
- The passkey list shows name, user, created and last-used dates and who invited each one.
  Deleting a passkey ends its sessions right away; the last way to sign in cannot be deleted.

## MCP server

The service is a read-only [MCP](https://modelcontextprotocol.io) server at `<ORIGIN>/mcp`
(`https://crash.mumcord.app/mcp` in production), so an AI client can search and read the crash
data. It uses the Streamable HTTP transport of the official `@modelcontextprotocol/sdk` in
stateless mode: `POST` only (JSON responses, no session id); `GET` and `DELETE` answer `405`.
There are no write tools: no status changes, issues or deletes. The same instructions are at
`/help/mcp` ("Help" in the top bar).

**Tools** (results are compact JSON as text; errors are tool errors):

- `list_crash_groups(status?, query?, version?, kind?, component?, since?, limit≤100)`: id, title
  (AI title or cause), kind, status, severity, component, count, first/last seen, versions, issue
  URL and admin link, most recently seen first.
- `get_crash_group(id)`: details, the AI analysis (summary, likely cause, suspect location, fix
  hint, labels) and the latest 10 reports (metadata only).
- `get_crash_report(id, include_raw=false, include_logs=false)`: the parsed report; the raw text
  only with `include_raw`, the last log lines and the user note only with `include_logs`.
- `crash_stats(days=30)`: counts per day, top groups, per version, per OS and per component (from
  the stored reports, so within the 90-day retention and 50 reports per group).
- `insights_summary(days=30, by?, name?)`: what the Insights tab shows: installs and updates, app
  versions, systems, hardware, voice quality and shares over 7, 30 or 90 days; with `by` and `name`
  only the reports of that one group.
- `insights_groups(kind, by, days=30, query?)`: compares groups, `kind` `voice` or `shares`, by
  the same fields as `GET /api/admin/telemetry/groups`.
- `insights_raw(table="metrics", days=30, query?, offset=0)`: the stored reports of `metrics`,
  `shares` or `installs`, 100 per page.

**API tokens.** Signed in, open "People & sign-in" > "API tokens", enter a name (e.g.
"Laptop – Claude Code") and an expiry (30 days, 90 days by default, 1 year or never). The token
(`mcr_` + 32 random bytes, base64url) is shown once, with the client blocks below already filled
in. The server stores only its SHA-256, the first 8 characters for recognition, name, user,
created, expires, last used (updated at most once a minute) and revoked. Each user has their own
tokens (at most 25) and can revoke them in the list. Deleting a user or resetting their
password + 2FA revokes their tokens. Managing tokens needs a session and the CSRF header; a
token works only for `/mcp`, never for the admin page or `/api/admin/*`. `/mcp` answers `401`
with `WWW-Authenticate: Bearer` for a missing, unknown, revoked or expired token, and `429` above
`MCP_RATE_LIMIT_PER_MINUTE` requests per token.

**Claude Code** ([docs](https://code.claude.com/docs/en/mcp)):

```sh
claude mcp add --transport http mumcord-crashes https://crash.mumcord.app/mcp \
  --header "Authorization: Bearer <token>"
```

**Claude Desktop / claude.ai** ([help article](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp)):
add a custom connector (Pro/Max: Customize > Connectors > + Add > Add custom connector;
Team/Enterprise: an owner, under Organization settings > Connectors > Add > Custom > Web) with the
URL `https://crash.mumcord.app/mcp` and, under "Request headers", `Authorization: Bearer <token>`.
Custom connectors connect from Anthropic's cloud, so this works only while the service is
reachable from the public internet.

Alternatively, from your own machine: `claude_desktop_config.json` runs local servers only, so
the [`mcp-remote`](https://github.com/geelen/mcp-remote) bridge (needs Node.js) forwards to the
endpoint. In Settings > Developer > Edit Config, then restart:

```json
{
  "mcpServers": {
    "mumcord-crashes": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://crash.mumcord.app/mcp", "--header", "Authorization:${AUTH_HEADER}"],
      "env": { "AUTH_HEADER": "Bearer <token>" }
    }
  }
}
```

The header value sits in `env` without a space in `args`, as the mcp-remote README recommends
(Windows quoting bug).

**pi** ([docs](https://pi.dev/docs/latest/mcp)). The pi coding agent has built-in MCP support
(stdio and Streamable HTTP). `${NAME}` in `headers` is read from the environment:

```sh
export MUMCORD_CRASH_TOKEN=<token>
```

```json
// ~/.pi/agent/mcp.json (or .pi/mcp.json in a trusted project)
{
  "mcpServers": {
    "mumcord-crashes": {
      "url": "https://crash.mumcord.app/mcp",
      "headers": { "Authorization": "Bearer ${MUMCORD_CRASH_TOKEN}" }
    }
  }
}
```

Or: `pi mcp add mumcord-crashes --url https://crash.mumcord.app/mcp --bearer-token-env-var MUMCORD_CRASH_TOKEN`.

**Example prompts:** "Which new crashes appeared since 0.7.1?", "Show the crash stats of the
last 7 days. Which component crashes most?", "Summarize the top 3 open crash groups and their
likely causes.", "Get the latest report of the most frequent SIGSEGV group and explain the
backtrace.", "Are there crashes that only happen on one OS?"

## GitHub issues

"Create GitHub issue" posts to `GITHUB_REPO` with the AI title (or `Crash: <cause>`) and a short
body: kind, count, versions, OS list, first/last seen, the cause, the top app frames, the
running/system context of the latest report (camera, screen share, desktop, GPU and driver),
links to the source locations at the release tag, and the AI summary if there is one. Home
directory names in the cause are replaced with `~`. The issue URL is stored on the group.

## AI analysis

With `ANTHROPIC_API_KEY` set, every new group is analyzed in the background with
`claude-haiku-5-5` (ingest does not wait for it); "Re-analyze" runs it again. The model returns
structured JSON: `title`, `summary`, `likely_cause`, `component`, `severity`, `suggested_labels`,
`suspect_location` and `fix_hint`. Errors, refusals and timeouts are stored on the group and
shown in the page.

With `AI_INCLUDE_SOURCE=1` (default) the service takes file:line locations from the cause and the
app frames (at most 5), fetches each file at tag `v<version>` (falling back to `main`) from
raw.githubusercontent.com, or through the contents API when `GITHUB_TOKEN` is set, and adds
±40 numbered lines around each location (about 60 KB in total). Files are cached in memory.
When no location is found and `GITHUB_TOKEN` is set, a GitHub code search for a distinctive
phrase of the cause is tried.

## Mumbot webhook

With `MUMBOT_WEBHOOK_URL`, `MUMBOT_WEBHOOK_TOKEN` and `MUMBOT_CHANNEL` set (values starting with
`CHANGE_ME` count as unset), the service posts a message card into a Mumble channel through a
[Mumbot](https://github.com/Mumcord/mumbot) webhook bot (0.5.x):

- when a **new group** appears: after its AI analysis has finished or failed (at most 30 s), right
  away when AI is off;
- when a group marked **fixed or ignored** comes back (regression).

Further reports of an open group post nothing, and a group gets at most one card per hour
(in-memory cooldown). Webhook errors are logged and never affect ingest; each request has a 5 s
timeout.

Mumbot's API is `POST /message` with the header `X-API-Key: <key>` and the body
`{"channel": <id>, "message": "<text>"}`; the channel must be a numeric id. Mumbot has no card
object (Mumcord/mumbot#13 was not planned) and escapes HTML, so the message is Mumcord's typed
BB code `[card …]…[/card]`, which Mumcord renders as a card (`docs/message-cards.md` in the Mumcord
repo). Official Mumble clients show the BB code as text. Mumbot turns lowercase `http(s)://` into
links, which would break a card attribute, so the card URL is sent as `HTTPS://…`; Mumcord accepts
it. Example:

```
[card title="Screen decoder returns no frame for a keyframe" color=error icon=error url="HTTPS://crash.mumcord.app/#/groups/<groupId>"]
**High** · screenshare
The decoder returns no frame for a keyframe and the demo panics instead of skipping it.
- Version: 0.7.1
- OS: linux x86_64
- Kind: panic
- Count: 1
- Suspect: `crates/engine/examples/crash_demo.rs:17`
[/card]
```

- Title: the AI title, else `Crash: <cause>` (home directories removed).
- Colour from the AI severity, else from the kind (signal/crash critical, panic high, hang medium):
  critical/high `error` (red), medium `warning` (orange), low no colour (Mumcord's neutral stripe).
- With AI: severity label, component and the summary (trimmed). Fields: versions, OS + arch of the
  report, kind, count, suspect location (AI, else the cause's `file:line`).
- Title and the "Open" button lead to `${ORIGIN}/#/groups/<groupId>`; the admin page opens that
  group after the passkey login.
- Never in the card: log lines, the user note, OS version, kernel, hardware or running context.
  The channel may be semi-public.

### Running Mumbot next to the service

Mumbot is configured by a `bot.toml` (it does not expand environment variables; only the server
password can come from `SERVER_PASSWORD`). The API key and channel passwords therefore have to be
in the file: render it from CI secrets at deploy time and mount it read-only. Keys:
Mumbot's `docs/configuration.md`.

```toml
# bot.toml (secret, never committed)
[server]
host = "mumble.example.org"
port = 64738
name = "Crash reports"
cert_name = "crash-reports"     # stable identity, no spaces
channel = "Crash reports"               # joined at login
# connect password: SERVER_PASSWORD env

[http]
listen = "0.0.0.0:8080"         # inside the container; not published to the host

[[keys]]
key = "CHANGE_ME_MUMBOT_KEY"    # openssl rand -hex 32, same value as MUMBOT_WEBHOOK_TOKEN
label = "crashreports"
channels = ["Crash reports"]

[[token]]                       # channel password (Mumble access token)
channel = "Crash reports"
password = "CHANGE_ME_CHANNEL_PASSWORD"
```

```yaml
services:
  crashreports:
    # … as before, plus:
    environment:
      MUMBOT_WEBHOOK_URL: http://mumbot:8080/message
      MUMBOT_WEBHOOK_TOKEN: ${MUMBOT_WEBHOOK_TOKEN}
      MUMBOT_CHANNEL: "Crash reports"      # or its numeric id
  mumbot:
    image: ghcr.io/mumcord/mumbot:0.5.1
    command: ["webhook"]          # only the webhook module
    restart: unless-stopped
    user: "10001:10001"
    read_only: true
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    environment:
      MUMBOT_CONFIG: /config/bot.toml
      SERVER_PASSWORD: ${MUMBLE_SERVER_PASSWORD}
      RUST_LOG: info
    volumes:
      - ./bot.toml:/config/bot.toml:ro
      - mumbot-data:/data           # client certificate = the bot's identity
volumes:
  mumbot-data:
```

No port is published: the crash service reaches Mumbot over the compose network. Mumbot warns at
start that HTTP on `0.0.0.0` is unencrypted; that traffic stays on the internal network. Check the
bot with `GET http://mumbot:8080/health` (`"connected":true`) and the key with
`GET /channels` (header `X-API-Key`).

## GitHub webhook

New issues and pull requests anywhere in the organisation are posted as cards into
`MUMBOT_GITHUB_CHANNEL` (default: `MUMBOT_CHANNEL`; a different channel must also be in the Mumbot
key's `channels` list). Setup:

1. `openssl rand -hex 32` → `GITHUB_WEBHOOK_SECRET` (deploy secret, never committed).
2. GitHub: organisation **Settings → Webhooks → Add webhook**:
   - Payload URL: `https://crash.mumcord.app/api/github/webhook`
   - Content type: `application/json`
   - Secret: the value from step 1
   - "Let me select individual events": **Issues** and **Pull requests** (nothing else)
3. GitHub sends a `ping`; the webhook page shows a green tick when the service answered 200.

Behaviour:

- Every request must carry a valid `X-Hub-Signature-256` (HMAC-SHA256 of the raw body, compared in
  constant time), else 401. Bodies over 1 MB get 413. Without `GITHUB_WEBHOOK_SECRET` the route is
  404.
- Cards go out for `issues` / `opened` and `pull_request` / `opened` or `ready_for_review`. Draft PRs
  wait until they are ready for review. Issues and PRs by bots (`type: Bot` or a login ending in
  `[bot]`, e.g. dependabot) are skipped. Other events and actions answer 202 and post nothing.
- Dedupe: the `X-GitHub-Delivery` id and the issue/PR (`repo#number`) are kept in SQLite for 7 days,
  so a redelivery, or a PR going back to draft and ready again, posts once.
- The service answers right away; the card is posted in the background and failures are logged.

```
[card title="New issue: Crash when joining a channel" color=info icon=info url="HTTPS://github.com/Mumcord/mumcord/issues/42"]
- Repo: Mumcord/mumcord
- Number: #42
- Author: octocat
- Labels: bug, audio
[/card]

[card title="New pull request: Add push to talk overlay" color=success icon=check url="HTTPS://github.com/Mumcord/mumcord/pull/7"]
- Repo: Mumcord/mumcord
- Number: #7
- Author: octocat
- Branches: main ← ptt-overlay
- Changes: +120 / −8
[/card]
```

Issues are `info` (blue), pull requests `success` (green). Labels appear when set; a branch from a
fork is shown as `owner:branch`. Title and "Open" lead to the issue or PR on github.com.

## Daily GitHub statistics

With the Mumbot webhook configured and `GITHUB_ORG` set (default `Mumcord`), the service posts one
card a day at `GITHUB_STATS_TIME` in `GITHUB_STATS_TZ` (default 22:00 Europe/Berlin; the next run is
computed with `Intl` in that zone, so it stays at 22:00 local across the DST changes). `GITHUB_STATS=0`
turns it off.

Numbers come from the public GitHub REST API, with `GITHUB_TOKEN` when set, else unauthenticated:

- followers: `GET /orgs/{org}`;
- stars: summed over all public repos that are neither archived nor forks
  (`GET /orgs/{org}/repos?type=public&per_page=100`, paginated);
- open issues and PRs: search `is:issue is:open org:{org}` and `is:pr is:open org:{org}`;
- new in 24 h: the same searches with `created:>=<now − 24 h>`.

Each day's numbers, including the stars per repo, are stored as a snapshot in SQLite. The card shows
the change against the previous snapshot and the three repos with the most new stars since then:

```
[card title="Mumcord on GitHub · 2026-11-07" icon=chart url="HTTPS://github.com/Mumcord"]
- Stars: ★ 128 (+3)
- Followers: 41 (+1)
- Open issues: 17 (−2)
- Open PRs: 4 (±0)
- New in 24 h: 3 issues, 1 PR
- Most new stars: mumcord +2, mumbot +1
[/card]
```

The day's snapshot is written before the card is posted and is the guard against a second card,
also across restarts. If the service was down at the run time and starts later the same day (before
midnight local time), it posts once at start. An API error (e.g. the rate limit) is logged and that
day's card is skipped (a restart the same evening tries again); nothing crashes.

## Reaction counter

The reaction chips on the pages of mumcord.app (under pictures and titles) show one total per
page and reaction, the same for every visitor. Traefik sends `https://mumcord.app/api/site/*` to
this service, so the pages call it on their own origin;
`https://crash.mumcord.app/api/site/reactions` is the same endpoint.

```bash
curl -sS 'https://mumcord.app/api/site/reactions?page=download'
# {"fire":20,"joy":27,"heart":7,"rocket":14,"eyes":21,"headphones":28,"disk":8,…}

curl -sS https://mumcord.app/api/site/reactions \
  -H 'Origin: https://mumcord.app' -H 'Content-Type: application/json' \
  -d '{"page":"download","id":"rocket"}'
# {…,"rocket":15,…}                      one more; "on":false in the body takes one back
```

- `GET /api/site/reactions?page=<page>` returns the page's totals, one number for every id.
- `POST /api/site/reactions` with `{"page":"download","id":"rocket"}` adds one and returns the
  page's new totals. With `"on": false` it takes one back. Without `page` it is the home page,
  without `on` it adds.
- `page` and `id` come from two fixed lists in `src/reactions.ts`, so nobody can create rows at
  will; anything else is refused with 400. `REACTION_PAGES` are the website's page ids (`PageId`
  in `src/i18n/index.ts` of the repo root). `REACTION_IDS` are short names for the emoji on the
  chips (the emoji themselves are in `src/scripts/play.ts`), plus four spares: `fire`, `joy`,
  `heart`, `rocket`, `eyes`, `headphones`, `disk`, `crab`, `star`, `sparkles`, `party`,
  `trophy`, `brain`, `robot`, `note`, `dice`, `gamepad`, `palette`, `rainbow`, `moon`, `camera`,
  `screen`, `lock`, `thumbsup`, `clap`, `mic`, `bolt`. Two tests compare both lists with the
  website. A new id goes at the end of the list: the seed of an id depends on its place.
- Seed: a total does not start at 0 but at a fixed number from 4 to 30 that follows from the
  page and the id alone (`reactionSeed`: a hash of the page picks the start, each id takes its
  own step), so the chips of one page show different modest numbers and nothing is configured.
  The total shown is seed plus clicks.
- The table `site_reactions` (`page`, `id`, `count`) holds the clicks alone, without the seed,
  and only for pairs somebody clicked. Nothing else is stored. Taking back never goes below
  zero clicks, so a total cannot fall under its seed. The service does not know who added what:
  anybody may take one back, within the limit and down to the seed.
- Every answer carries `Cache-Control: no-store`.
- Limit: 3 changes (adding or taking back) per client and page in 24 hours. The fourth is
  answered with 429, `Retry-After` and the page's current totals as the body, so the page can
  show them all the same.
- The limit never holds an address. Its key is an HMAC-SHA256 of the client address (IPv6: of
  the /64 prefix) and the page under a random secret that is made when the process starts and
  exists only in memory. An entry is dropped once its 24 hours are over (checked every 10
  minutes); a restart drops all of them and the secret. At most 100,000 client-and-page pairs
  are tracked at once; beyond that new ones get 429 until entries expire.
- Only pages of the website may call it from a browser: an `Origin` outside `SITE_ORIGINS` gets
  403 (also on the preflight and on GET), a POST needs an allowed `Origin` and
  `Content-Type: application/json` (415 otherwise), and the body may be 128 bytes at most. A page
  of another site therefore cannot make a visitor's browser change a reaction. The answers carry
  `Access-Control-Allow-Origin` for the allowed origin, without credentials.
- Which reactions somebody clicked is remembered by their browser alone (`localStorage`, key
  `mumcord.reactions`, a list of `page:id`), so the page can show them as pressed and take them
  back. It is never sent anywhere.

In development the website's dev server forwards `/api/site` to the live site (`astro.config.mjs`
in the repo root). The page then shows the live numbers, and a click from `http://localhost:4321`
is refused with 403, so it counts nothing. To try the whole thing against a local service, start
it with the dev origin allowed and point that proxy at it for the time being
(`target: "http://localhost:8787"`):

```bash
SITE_ORIGINS=https://mumcord.app,http://localhost:4321 PORT=8787 DATA_DIR=./data npm start
```

## Privacy

- Retention: every report (raw text, log lines, system details) is deleted 90 days after it arrives, checked at start and every 6 hours. Groups keep only their aggregate: count, first/last seen, versions, status, analysis and issue link. Reports carry no install or user id, so a single report cannot be traced back to a person or deleted on request; the fixed retention is the safeguard.

- The client IP is never stored. It is used only in memory for the rate limit.
- Abuse reports: kept 90 days, then deleted with the email. No reporter name, certificate or
  address is sent or stored; only the Mumcord team sees them on the admin page. Logs carry the
  report id at most, never contents, names, emails or certificate hashes.
- Data donation: no address, no ID and no time of day are stored, only the day; see
  "Data donation" for the list of fields and the retention.
- Reaction counter: a total per page and reaction, nothing about who clicked. For its limit of 3
  changes per page in 24 hours the client address is turned into a keyed hash that exists only in
  memory (see "Reaction counter").
  Neither the address nor the hash is written to the database or the log.
- Reports contain what the app writes: version, OS, kernel, desktop, CPU, GPU and driver, memory,
  screen sizes, what was running (camera, screen share, install type), the backtrace, and the
  last log lines. The JSON variant can also carry a user note and a random install ID.
- **To GitHub (public issue):** kind, counts, versions, OS list, timestamps, the cause (home
  directory names removed), the top app frames, the running/system context of the latest
  report, links into the public repo, and the AI summary. The user note and the log lines go
  there only if the admin ticks the checkbox for that issue. Never the raw report.
- **To Anthropic:** kind, cause, normalized top app frames, versions, OS list, thread, uptime,
  the running/system context, and source snippets from the public Mumcord repo. Log lines and
  the user note only with `AI_INCLUDE_LOGS=1`. Nothing is sent without `ANTHROPIC_API_KEY`.
- **Through MCP:** whatever a token holder's client asks for, including log lines, the user note
  and the raw report when it sets `include_logs` or `include_raw`. It then goes to the model
  provider that client uses. Tokens are personal; revoke them when a device is lost.
- **To the Mumbot channel:** title, AI severity, component and summary, versions, OS + arch,
  kind, count, suspect location and the admin link. No log lines, user note or system details.
- To GitHub for source snippets: only repo paths and the release tag, no report data (except
  the code search phrase taken from the cause, and only when `GITHUB_TOKEN` is set).
