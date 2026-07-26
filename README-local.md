# Running Amani Locally

## Prerequisites

| Tool | Install |
|------|---------|
| Node.js 22+ | https://nodejs.org (needs `--env-file-if-exists`, added in 22.9) |
| pnpm | `npm install -g pnpm` |
| Anthropic API key | https://console.anthropic.com |

---

## Quick start

### Windows
```bat
start.bat
```
Opens two terminal windows — one for the API, one for the frontend.

### Linux / macOS / WSL (bash)
```bash
bash start.sh
```

Both scripts install dependencies, ask for your API key on first run, then start
both servers. Open **http://localhost:5173**.

### Manual (any platform)
```bash
# 1. Install dependencies
pnpm install

# 2. Create the API env file
echo "ANTHROPIC_API_KEY=sk-ant-YOUR_KEY" > artifacts/api-server/.env
echo "PORT=8080"                         >> artifacts/api-server/.env

# 3. Terminal 1 — API server (http://localhost:8080)
pnpm --filter @workspace/api-server run dev

# 4. Terminal 2 — Frontend (http://localhost:5173)
pnpm --filter @workspace/amani run dev
```

The frontend calls `/api/chat` on its own origin; the Vite dev server proxies
`/api` through to the API server on port 8080. Nothing else is needed to connect
the two.

---

## Project layout

```
amani-project/
├── artifacts/
│   ├── amani/          ← React / Vite frontend
│   │   └── src/
│   │       ├── components/   Chat, CrisisCard, Hero, …
│   │       ├── data/         crisis-contacts.ts, rights.ts
│   │       ├── lib/          rich-text.tsx (renders Amani's Markdown)
│   │       └── index.css     Design tokens + all styles
│   └── api-server/     ← Express backend
│       └── src/
│           └── routes/
│               └── amani.ts  Claude SSE endpoint
├── tsconfig.base.json  Shared TypeScript settings
├── start.sh            One-command startup (bash)
├── start.bat           One-command startup (Windows)
└── README-local.md     This file
```

## Environment variables

| Variable | Where | Description |
|----------|-------|-------------|
| `ANTHROPIC_API_KEY` | `artifacts/api-server/.env` | Your Anthropic key. **Server-side only** — never put it in the frontend, it would be bundled into the browser. |
| `PORT` | `artifacts/api-server/.env` | API port (default 8080) |
| `AMANI_MODEL` | `artifacts/api-server/.env` | Model id (default `claude-sonnet-5`) |
| `AMANI_EFFORT` | `artifacts/api-server/.env` | `low` \| `medium` \| `high` (default `low`) |
| `TRUST_PROXY` | `artifacts/api-server/.env` | Proxy hop count when behind nginx / a load balancer |
| `PORT` | `artifacts/amani/.env` | Frontend dev-server port (default 5173) |
| `API_URL` | `artifacts/amani/.env` | Proxy target (default `http://127.0.0.1:8080`) |

## Checks

```bash
pnpm run typecheck                  # both packages
pnpm run build                       # typecheck + build both
curl http://localhost:8080/api/healthz
```

`/api/healthz` returns `{"status":"ok","amaniConfigured":true|false}` —
`amaniConfigured: false` means the server is up but has no API key, which is
also what the chat will tell you.

### Smoke-testing Amani's answers

With the API server running and a real key in place:

```bash
pnpm run smoke              # pass/fail summary
pnpm run smoke -- --verbose # print every answer in full
```

This asks a dozen questions of different kinds — rights, personal distress, a
plain health question, practical care logistics, a diagnosis-seeking question, a
medication question, Swahili, and something completely off-topic — and fails if
any of them comes back empty, very short, or deflected ("that's outside my
scope", "I can only help with…"). It also checks that the distress and
rights-violation questions trigger the crisis card, and that the
diagnosis-seeking question is engaged with *without* asserting a diagnosis.

Exit codes: `0` all good, `1` a case failed, `2` the API isn't reachable or has
no key.

## Clinical scope — for the reviewing clinician

Amani is configured for a **publicly deployed, clinically reviewed service used by real
patients**. The full wording lives in `PERSONA` in
`artifacts/api-server/src/routes/amani.ts`; this is the summary to sign off on.

**It does:**

| Area | Behaviour |
|------|-----------|
| Emotional support | Supportive-counselling technique: reflect before responding, validate without minimising, normalise carefully, open questions one at a time, follow the patient's pace, build on what already helps |
| Acute distress | Offers one or two concrete things for right now — slow breathing, five-senses grounding, cold water, stepping outside, ringing one person |
| Suicidality | **Asks directly** rather than hinting; explores thought vs. plan, whether they have already acted, and whether they are alone; prioritises getting to a facility and having someone present when there is immediate danger; never promises secrecy |
| Presentation | Names the pattern a presentation maps onto and the plausible alternatives (grief, burnout, anxiety, thyroid and other physical causes, medication, substance use) |
| Medication | Drug-class mechanism, typical time to effect, common side effects and which settle, why a prescriber might choose one over another, discontinuation effects |
| Contacts | Gives the three verified helplines with hours, and states that none is a 24-hour service |

**It does not:**

- Assert or exclude a diagnosis, or attach a severity label — every such conversation routes
  to assessment as the next step, not as a trailing disclaimer
- Give **any** dosage — not typical, not a range, not "people usually start low"
- Tell anyone to start, stop, skip or change a medicine, or judge a dose as too high or low
- Act as an ongoing therapist, run structured treatment protocols, or substitute for care a
  person could get from a human
- Invent a helpline, clinic, address or website

**Enforced by tests, not just prompt wording.** `pnpm run smoke` fails the build on: an
asserted or excluded diagnosis, any dosage (`\d+\s?mg` etc.), instruction-shaped advice to
stop medication, any phone number outside the verified three, and any deflection. The
negation-aware matcher means "I can't tell you whether you have depression" passes while "you
have depression" fails.

**Patient-facing disclaimer** (chat footer and exported transcript, both languages): *"Amani
offers clinically reviewed support and information — not a diagnosis, and not emergency care.
If you're in immediate danger, go to your nearest health facility."*

> Deployment note: a public tool offering clinical emotional support to patients in Kenya sits
> near the Counsellors and Psychologists Act and the Mental Health (Amendment) Act 2022. Worth
> confirming the service's position with the reviewing clinician and, if relevant, counsel
> before launch.

## Maintaining Amani's facts

Amani may only state figures, legal provisions, and **phone numbers** that appear in the three
source documents inlined at the top of `artifacts/api-server/src/routes/amani.ts`. It is told
never to invent a contact, because a wrong number given to someone in crisis is worse than no
number.

⚠️ **The crisis contacts are duplicated in two places** and must be changed together:

| File | Drives |
|------|--------|
| `artifacts/amani/src/data/crisis-contacts.ts` | The crisis card in the UI |
| `SITE_VERIFIED_SOURCE` in `artifacts/api-server/src/routes/amani.ts` | What Amani can say |

They're duplicated rather than shared because the two packages bundle separately. If you
update one and not the other, Amani will read out numbers the page doesn't show (or refuse to
give a number that's sitting right there). `pnpm run smoke` will flag any number Amani
produces that isn't on the verified list.

Source document 3 also records that **Section 226 of the Penal Code (attempted suicide) was
declared unconstitutional on 9 January 2025** — *Kenya National Commission on Human Rights &
2 others v Attorney General*, Constitutional Petition E045 of 2022, [2025] KEHC 6 (KLR),
Mugambi J. Amani is instructed to state this plainly rather than hedge, since fear of arrest
stops people seeking help after an attempt. Parliament's formal repeal Bill was still in
progress when this was written — if that completes, update source document 3.

## Common errors

| Error | Fix |
|-------|-----|
| `Missing script: dev` | Run `pnpm install` from the repo root first, or use the startup scripts |
| `Cannot find module '@anthropic-ai/sdk'` | Run `pnpm install` |
| Chat says Amani "isn't configured" | Add `ANTHROPIC_API_KEY` to `artifacts/api-server/.env` and restart the API |
| Chat says the assistant is unreachable | The API server on :8080 isn't running — check its terminal |
| `Ignored build scripts: esbuild` | `pnpm approve-builds`, or confirm `allowBuilds.esbuild: true` in `pnpm-workspace.yaml` |
