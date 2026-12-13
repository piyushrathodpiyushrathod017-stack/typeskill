# Google sign-in — setup & notes

TypeSkill now has a Google-only sign-in that unlocks a private dashboard, report and certificate.

## What was added

| File | Purpose |
| --- | --- |
| `login.html` | Google-only sign-in page (no password form) |
| `report.html` | Private performance report: speed, accuracy, lessons, trend chart, goals, action plan, achievements |
| `assets/js/auth.js` | Google Identity Services, ID-token verification, session, per-user progress sync, header account menu, page gate |
| `assets/js/report.js` | Renders the report from the signed-in user's data |
| `assets/js/auth-extras.js` | Personalizes the dashboard greeting and pre-fills the certificate with the Google profile and real results |
| `assets/js/coach.js` | Post-test feedback: new personal best, gap to next level, practice CTA |
| `assets/css/auth-ui.css` | Styling for all of the above |

Protected pages: `student-dashboard.html`, `report.html`, `certificate.html`. They carry
`<meta name="typeskill-auth" content="required">` and show a sign-in gate until a verified
Google session exists.

## One thing you must do in Google Cloud Console

The client **ID** in `assets/js/auth.js` is public by design and is safe in browser code.
Google still requires you to whitelist every origin that uses it:

1. Open <https://console.cloud.google.com/apis/credentials> and select the project.
2. Open the OAuth 2.0 Client ID `393823830184-...apps.googleusercontent.com`.
3. Under **Authorized JavaScript origins**, add:
   - `https://typeskilly.pages.dev`
   - `https://<your-custom-domain>` (if you use one)
   - `http://localhost:1111` (for local testing)
4. Save. Changes can take a few minutes to propagate.

`http://localhost` and `https://` are secure contexts, which the token verification needs.

## About the client secret

The `GOCSPX-...` secret you were given is **not used** in this site, intentionally:

- A secret in front-end code is visible to everyone and would let anyone impersonate the app.
- The authorization-code flow that needs the secret requires a server-to-server call, which a
  static Cloudflare Pages site does not have.
- Google Identity Services returns a signed **ID token** directly to the browser. `auth.js`
  checks its signature against Google's public keys (`https://www.googleapis.com/oauth2/v3/certs`)
  and validates `aud`, `iss` and `exp` before creating a session. That is the correct flow for
  a static site, and it needs only the public client ID.

If you later add a backend/Worker for cross-device syncing, store the secret as a server-side
environment variable (e.g. with `wrangler secret put GOOGLE_CLIENT_SECRET`) and exchange the
authorization code there. Never place it in a file under `assets/`.

## How user data works

- Session: `typeskill_auth_session` (localStorage, 7 days).
- A signed-in user's progress is snapshotted under `typeskill_user_<google-sub>` so different
  Google accounts on the same device do not mix. On sign-in the snapshot is restored; on
  sign-out or page hide it is saved again (also every 10 seconds).
- Test results are recorded as events from `typing-test.js`, `practice.js` and
  `lesson-player.html` into `typeskill_history`; the report reads the last sessions from there.
- Existing practice done before the first sign-in is kept and seeded into the new account.

This is device-local by design: the report is private to the browser and there is no server
database. Clearing browser storage removes the data.

## Troubleshooting

- **"This browser or app may not be secure"** — serve over HTTPS or from `localhost`; do not
  open the files with `file://`.
- **"The sign-in was issued for another application" / origin error** — the current domain is
  missing from Authorized JavaScript origins.
- **Popup blocked** — allow pop-ups for the site; the Google button uses popup UX.
- **Report is empty** — take a speed test or finish a lesson first; the report renders whatever
  history is available and shows a helpful empty state otherwise.
