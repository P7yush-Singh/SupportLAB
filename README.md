# SupportLAB — Gamified IT Support Career Simulator

Train for Service Desk, Desktop Support and Technical Support L1/L2 roles by handling realistic fictional workplace incidents. The primary experience is now a stateful support desk: **accept → investigate → diagnose → act safely → verify or escalate → document → earn XP**.

## Career training
- Twelve workplace incidents across three progressively unlocked rotations: networking/DHCP/DNS, printing, Outlook/Microsoft 365, storage, Active Directory, endpoint management, VPN, hardware, file access, Windows updates and security triage.
- Each ticket starts with a requester report, asset, different workstation state and authorization policy. Collect observations using requester interviews, Windows command terminal and domain-specific workstation tools.
- Changes require authorization and relevant evidence; outputs change with the simulated machine's state. A correct resolution requires a successful post-change test. Escalation is a valid outcome only for the appropriate specialist team with required diagnostic evidence.
- Document priority, classification, symptoms, diagnosis, action and verification/next steps. Case quality rewards accurate impact classification and case-specific technical notes, and deducts coach hints and blocked changes. The note rubric is keyword-based, not an expert human or AI judgment.
- XP awards only the highest result for each distinct case. Replay or reset the workstation safely without farming rank. Five career ranks, six achievements, skill coverage and first-completion streak.
- Saved and resumable attempts, account-isolated career records, and best-case notes preserved across retries, downloadable training portfolio and JSON progress export. Guest mode remains available, with LocalStorage on the current browser.
- Ten structured lessons, searchable knowledge base, quizzes, revision simulations, separate command reference, mock interviews and optional technical tutor remain available as **revision**, not the primary career experience.

## Simulation boundary
No live machines, corporate data, real Active Directory or SCCM connection, external shell execution or network probing are involved. Commands and workstation changes are deterministic, allowlisted simulations with fictional assets and documentation addresses. This prepares learners for the support workflow but does not replace supervised work on real systems. Results represent simulated training, not professional work experience or an accredited certification.

## Run locally
Node.js 24 recommended (tested).
```bash
npm ci
cp .env.example .env.local
npm run dev
```
Visit http://localhost:3000. Guest mode works without database configuration; for accounts, set a valid `MONGODB_URI` in your ignored environment file and permit authorized network access to Atlas. `MONGODB_DB` defaults to `supportlab`.

## Deploy on Vercel
Import the repository using the Next.js preset, root `./`, Node.js 24.x, default npm install and `npm run build`.

Set `MONGODB_URI` (server-side secret) and optionally `MONGODB_DB=supportlab` under Vercel project environment variables. Never expose credentials with `NEXT_PUBLIC_`, put them in source, or commit `.env.local`. Ensure the Atlas database user has access only to the intended database and configure permitted deployment network access. Rotate any credential previously shared. `APP_URL` is optional; if supplied, it must match the canonical origin exactly (including scheme), and other preview origins won't accept authenticated mutations.

Optional: configure `GEMINI_API_KEY` and `GEMINI_MODEL` for the existing Gemini tutor. Only signed-in learners can use it; requests are rate-limited. The built-in guide remains available when unconfigured. The career simulator does not need an AI service. Never submit confidential tickets, credentials or personal data.

## Data and security
Account passwords are bcrypt hashed. Random session tokens are stored as SHA-256 hashes in MongoDB, with a 14-day expiry and secure HttpOnly SameSite=Lax production cookies. Account data is isolated per user. The server validates individual actions and calculates career results from canonical case definitions and event replay; clients cannot directly award account XP. Signup/signin are rate-limited and state-changing routes verify origin. Guest progress may be edited by the browser owner; it is not a trusted credential. Case attempts are limited to 180 events, notes to 500 characters per field; old revision history retains 500 attempts. Case notes are saved in the learner's workspace. Do not enter real customer information or passwords. Export is a JSON backup, not an import feature.

Email/password authentication does not presently verify email ownership or offer email-based password recovery; add an approved email service before relying on accounts for sensitive or large-scale production use. No billing, admin panel, corporate integrations or actual remote computer commands.

## Verification
```bash
npm run lint
npm test
npm run build
npm start
```
The unit tests exercise all twelve missions, unauthorized changes, premature closure, incorrect escalation, scoring, replay, rank gates, persistence and malformed actions. With a production server running on port 3000, run `npm run test:career` for the actual browser workbench and gamification workflow; `npm run test:browser` and `npm run test:full` cover the existing guest learning and revision flows (the full suite expects a deliberately unavailable database). `npm run test:auth` verifies real MongoDB account persistence and per-user case progress isolation with a disposable localhost database. Set `MONGODB_URI`, `MONGODB_DB` for the app and `TEST_MONGODB_URI`, `TEST_MONGODB_DB` for the auth test. The auth test refuses non-loopback URIs. On Linux browser tests use packaged Chromium; set `CHROMIUM_PATH` for a compatible local browser and `TEST_URL` if needed.
