# SupportLAB — IT Support Training Workspace

A practical personal learning workspace for Service Desk, Desktop Support and Technical Support L1/L2 roles. Learn → Practice → Troubleshoot → Explain → Review → Revisit weak areas.

## Features
- Responsive dashboard, light/dark appearance, and original SupportLAB branding.
- Ten structured starter IT support lessons, search, bookmarks and completion tracking.
- Twenty scenario/knowledge questions (including true/false), topic filters, timed practice, explanations and missed-question revision.
- Six interactive troubleshooting simulations and four Service Desk ticket labs.
- Safe simulated Windows terminal with 20 command references, history and fictional outputs. It **never executes real commands** or contacts external hosts.
- Mock interviews (20 prompts) with typed responses, optional browser speech recognition, model answers and self-review.
- Searchable knowledge base, local technical tutor and optional Gemini answers.
- Personal analytics, export/reset controls, and MongoDB accounts with signup/signin/signout and account-isolated progress.

## Run locally
Node.js 24 recommended (tested); use the repository root.
```bash
npm ci
cp .env.example .env.local
npm run dev
```
Visit http://localhost:3000. Guest mode works without database configuration; to use accounts, set a valid `MONGODB_URI` in the ignored environment file and enable authorized network access to Atlas. `MONGODB_DB` defaults to `supportlab`.

## Deploy on Vercel
Import the repository using the Next.js preset, root `./`, Node.js 24.x, default npm install and `npm run build`.

Set `MONGODB_URI` (server-side secret) and optionally `MONGODB_DB=supportlab` under Vercel project environment variables. Never expose credentials with `NEXT_PUBLIC_`, put them in source, or commit `.env.local`. Ensure the Atlas database user has access only to the intended database and configure permitted deployment network access. Rotate any credential previously shared. `APP_URL` is optional; if supplied, it must match the canonical origin exactly (including scheme), and other preview origins won't accept authenticated mutations.

Optional: configure `GEMINI_API_KEY` and `GEMINI_MODEL` for the Gemini tutor. Only signed-in learners can use it, requests are rate-limited, and the built-in guide remains available when unconfigured. See the [Gemini generateContent API](https://ai.google.dev/api/generate-content). Questions are sent to the provider only when explicitly choosing AI mode; never submit confidential tickets, credentials, or other personal data.

## Data and security
Account passwords are bcrypt hashed. Random session tokens are stored as SHA-256 hashes in MongoDB, with a 14-day expiry and secure, HttpOnly, SameSite=Lax production cookies. Account data is isolated per user. Progress actions are validated server-side and scores are computed from the question bank and lab decisions. Signup/signin are rate-limited; state-changing routes verify the origin. Guest progress stays in browser LocalStorage and is separate from account progress. Export is a JSON backup, not an import feature. Mock answers and ticket drafts are not saved to the server; only self-review or decision results are stored. Progress history maintains the most recent 500 attempts.

Email/password authentication does not presently verify email ownership or offer email-based password recovery; add an approved email service before relying on accounts for sensitive or large-scale production use. No paid plans, corporate integrations, live computer commands, certifications, or admin console are present. The curriculum and scenarios are starter content, not a complete professional certification syllabus.

## Tests
```bash
npm run lint
npm test
npm run build
npm start
```
With a production server running on port 3000, run `npm run test:browser` and `npm run test:full` for guest learning and lab flows. The full test expects a deliberately unavailable database to verify graceful failure. `npm run test:auth` checks actual auth and persistence when both the server and test process use a disposable local MongoDB database: set `MONGODB_URI`, `MONGODB_DB` for the app and `TEST_MONGODB_URI`, `TEST_MONGODB_DB` for the test. The auth test refuses non-loopback URIs. On Linux the browser suite uses packaged Chromium; set `CHROMIUM_PATH` for a compatible local browser and `TEST_URL` if needed.
