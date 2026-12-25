<h1 align="center">GoHealth</h1>

<p align="center"><strong>Own your health data.</strong></p>

GoHealth is a local-first TypeScript CLI and Grafana dashboard for exporting your Fitbit and Google Health data, storing daily insights in PostgreSQL, and exploring transparent wellness scores on your own computer.

Your OAuth tokens, raw exports, and database remain local. GoHealth is an independent open-source project and is not affiliated with or endorsed by Google, Fitbit, GoHealth LLC, or any healthcare provider.

![GoHealth connection screen — no account or health data](docs/images/connect.png)

*The local connection screen. No account or health data is shown.*

## What you get

- Google OAuth 2.0 authorization with offline refresh tokens
- Lossless gzip-compressed JSON exports
- Local PostgreSQL and Grafana containers
- Sleep, activity, physiological-stability, wellness, and confidence scores
- Heart rate, HRV, SpO₂, skin temperature, respiratory rate, sleep, and activity trends
- One small CLI: `goh`

## Requirements

- Node.js 24.22.3 or newer
- pnpm 12.10.0 (the version pinned in `package.json`)
- Docker Desktop, Colima, or another Docker-compatible engine
- A Google account with Google Health/Fitbit data
- A Google Cloud project with Google Health API enabled

## 1. Install GoHealth

```bash
git clone https://github.com/Wolfvus/gohealth.git
cd gohealth
pnpm install --frozen-lockfile
```

Run the CLI from the repository root to check the installation.

```bash
./bin/goh --help
```

## 2. Configure Google Health API

Google Health uses OAuth client credentials, not a simple API key. Each user should create their own Google Cloud project and keep its client secret private.

1. Open Google's [Google Health API setup guide](https://developers.google.com/health/setup).
2. Create or select a Google Cloud project.
3. Enable **Google Health API**.
4. In **Google Auth Platform → Audience**, choose **External**. While the project is in Testing, add your Google account under **Test users**.
5. In **Data Access**, add the Google Health read-only scopes you want. GoHealth requests the scopes listed in [`src/config.ts`](src/config.ts).
6. In **Clients**, create an OAuth client of type **Web application**.
7. Add this exact authorized redirect URI:

   ```text
   http://localhost:3000/oauth2/callback
   ```

8. Download the OAuth credentials JSON.
9. Save it inside this repository as:

   ```text
   .secrets/google-health-client.json
   ```

The `.secrets/` directory is ignored by Git. Alternatively, keep the file anywhere outside the repository and set:

```bash
export GOOGLE_HEALTH_CREDENTIALS=/absolute/path/to/client-credentials.json
```

If authorization reports `org_internal`, change the OAuth audience from Internal to External or use an account in the configured organization. Google currently limits Testing projects to listed test users, and Testing-mode refresh tokens may expire after seven days; see the [official OAuth setup documentation](https://developers.google.com/health/setup).

## 3. Set your local passwords

Copy `.env.example` to `.env` and choose your own values:

```bash
cp .env.example .env
```

`POSTGRES_PASSWORD` and `GRAFANA_ADMIN_PASSWORD` are both required; PostgreSQL and Grafana refuse to start without them, as does the importer without `POSTGRES_PASSWORD`. `GRAFANA_ADMIN_PASSWORD`, with `GRAFANA_ADMIN_USER` (default `admin`), is what you use to sign in to the dashboard.

## 4. Authorize and start

```bash
./bin/goh auth
./bin/goh start
./bin/goh open
```

`./bin/goh auth` starts a temporary server on port 3000. Open the local link printed in your terminal and select **Connect Google Health**. GoHealth securely stores the returned token and downloads the first export. Keep the terminal open until it confirms **Export saved**, then run `./bin/goh start` and `./bin/goh open`. `./bin/goh start` launches PostgreSQL and Grafana and imports the newest export. `./bin/goh open` opens the insight dashboard in a focused kiosk view and prompts for your Grafana admin login.

## CLI

```text
./bin/goh start            Start the dashboard
./bin/goh stop             Stop the dashboard
./bin/goh restart          Restart the dashboard
./bin/goh refresh          Pull and import the latest 30 days
./bin/goh refresh 90       Pull and import the latest 90 days
./bin/goh status           Show service status
./bin/goh open             Open the insights dashboard
./bin/goh auth             Renew Google authorization
./bin/goh --help           Show help
```

A successful refresh keeps only the newest compressed raw snapshot. Cleanup happens only after both export and database import succeed.

## Scores

GoHealth's scores are intentionally transparent:

- **Sleep:** 80% duration and 20% wearable-estimated efficiency.
- **Activity:** rolling seven-calendar-day Active Zone Minutes against a 150-minute target.
- **Physiological stability:** robust personal-baseline comparison of resting heart rate, HRV, SpO₂, skin temperature, and respiratory rate.
- **Wellness:** 45% sleep, 25% activity, and 30% physiological stability, reweighted when inputs are missing.
- **Confidence:** separate measurement of data coverage and baseline maturity. Scores below 60% confidence are marked provisional.

These are general-wellness summaries, not medical scores, diagnoses, predictions, or treatment recommendations.

## Privacy and security

- OAuth tokens and client credentials are stored under `.secrets/` with owner-only permissions.
- Raw health exports are stored under `data/` as owner-only gzip files.
- Credentials, tokens, exports, `.env`, build output, and local editor state are excluded by `.gitignore`.
- Grafana and PostgreSQL bind only to `127.0.0.1`.
- Grafana requires a login; anonymous access is disabled. Set your own `POSTGRES_PASSWORD` and `GRAFANA_ADMIN_PASSWORD` in `.env`; there are no default passwords.
- GoHealth never prints client secrets or refresh tokens.
- Compression is lossless; detailed health samples remain present in the export.

Before publishing a fork, inspect the entire Git history for credentials and personal data. Never commit downloaded OAuth JSON, tokens, or health exports.

## How it is built

- TypeScript and Express handle the local OAuth flow; a random state token protects the callback and the server binds to loopback.
- Gzip exports retain the original health samples. PostgreSQL stores the imported data and Grafana renders the trends.
- The authorization UI uses plain HTML and CSS with system fonts: no client-side JavaScript or external font requests.
- The dashboard places confidence guidance before the scores, so provisional results have context.

## Development

```bash
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

## License

MIT
