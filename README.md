# SupportLAB — V1 Foundation & Learning Hub

A personal learning workspace for Technical Support, Service Desk and Desktop Support L1/L2 preparation. Learn → Practice → Troubleshoot → Explain → Review feedback → Revisit weak areas.

## Run locally
Requires Node.js 20.9+ (Node 24 used in cloud testing).
```bash
npm ci
npm run dev
```
Open http://localhost:3000. No environment variables, backend, account, or API key are needed.

## V1 scope
- Responsive desktop/mobile navigation, light/dark appearance and accessible controls.
- Dashboard with real local completion counts, recent lessons and recommendations.
- Ten starter lessons across Windows, networking, AD, M365, SCCM, hardware, printers, VPN, ITIL and general support.
- Structured concepts, workflows, commands as reference only, interview question reveal and practice activities.
- Search/filter by category, difficulty and status; bookmarks; complete/undo; recent reading history.
- Progress export and confirmed reset. LocalStorage only: data is not synced across devices and export is a JSON backup, not an import feature.
- Actual practice scoring, interview history, simulation and AI are intentionally deferred.

## Checks
```bash
npm test
npm run build
npm start
```

## Roadmap
V2 Interview Practice Engine; V3 Troubleshooting Simulator; V4 Service Desk Ticket Lab; V5 simulated Command Lab; V6 Mock Interview Lab; V7 optional AI Tutor; V8 Progress and Mastery.

No authentication, subscriptions, payments, admin console, corporate integrations, or real host command execution. Learning completion is not a certification or proof of technical mastery.

### Browser checks
With the production server running on port 3000, run `npm run test:browser`. The test uses a packaged Chromium on Linux by default, or set `CHROMIUM_PATH` to a compatible local executable. Set `TEST_URL` to override the URL. Browser screenshots are generated in the ignored `test-results/` directory. 

## Deploy on Vercel
Import the GitHub repository in Vercel, choose the Next.js preset, and use the repository root. Use Node.js 24.x, the default npm install, and `npm run build`. No environment variables are needed for V1. Learning history and preferences are browser-local, so changing devices or site origins does not transfer progress.
