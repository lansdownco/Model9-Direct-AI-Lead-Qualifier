# AI Lead Qualifier — CLAUDE.md

## Project Overview

An AI-powered lead qualification workflow. A user fills out a form on the frontend with details about a prospect, clicks **Analyze**, and an AI workflow scores and summarizes the lead. Results are displayed directly in the frontend.

---

## WAT Framework

This project is structured around the WAT framework:

| Letter | Meaning | Role |
|--------|---------|------|
| **W** | Workflows / Instructions | The trigger.dev workflow that receives lead data, calls the AI, and returns a result. Lives in `W/`. |
| **A** | Agent | Claude Code (you). Builds, edits, and debugs everything in this project. |
| **T** | Tools / Scripts | Helper scripts, utilities, and one-off automation. Lives in `T/`. |

---

## Architecture

```
Frontend (Next.js → Vercel)
  │
  │  POST /api/analyze  ──►  trigger.dev Workflow
  │                               │
  │                               ▼
  │                          DeepSeek AI (qualification logic)
  │                               │
  │◄──────── JSON result ─────────┘
  │
User sees: Score + Tier + Reasoning
```

**Frontend** → Next.js, deployed on Vercel via GitHub.  
**Backend** → trigger.dev workflow, triggered via its API.  
**AI** → DeepSeek API called inside the trigger.dev workflow.  
**Communication** → Frontend calls trigger.dev's API endpoint; trigger.dev returns the result.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend framework | Next.js (App Router) |
| Frontend deployment | Vercel (connected to GitHub) |
| Backend / workflow runtime | trigger.dev |
| AI model | DeepSeek (via DeepSeek API, called inside the workflow) |
| Language | TypeScript throughout |

---

## Folder Structure

```
/
├── CLAUDE.md                   ← this file
├── W/                          ← Workflows & instructions
│   ├── lead-qualifier.ts       ← trigger.dev workflow (main logic)
│   └── prompts/
│       └── qualify-lead.ts     ← AI prompt template
├── T/                          ← Tools & scripts
│   └── test-workflow.ts        ← script to call the workflow locally for testing
└── frontend/                   ← Next.js app
    ├── app/
    │   ├── page.tsx            ← lead input form
    │   ├── api/
    │   │   └── analyze/
    │   │       └── route.ts    ← Next.js API route → calls trigger.dev
    │   └── results/
    │       └── page.tsx        ← displays qualification result
    ├── components/
    │   ├── LeadForm.tsx
    │   └── QualificationResult.tsx
    └── lib/
        └── triggerClient.ts    ← trigger.dev client/SDK setup
```

---

## Lead Input Fields

The form captures the following fields about a prospect:

| Field | Type | Notes |
|-------|------|-------|
| Company name | Text | |
| Industry | Text / dropdown | |
| Company size (employees) | Number | |
| Annual budget | Number / range | |
| Primary pain points | Textarea | |
| Current solutions | Text | |
| Purchase timeframe | Dropdown | e.g. 0–3 mo, 3–6 mo, 6–12 mo, 12+ mo |
| Decision maker info | Text | Name, title, authority level |
| Contact type | Dropdown | Phone or Email |
| Contact value | Text | Shown after contact type is selected |

> **Contact field UX**: A dropdown lets the user select "Phone" or "Email", then a text input appears for the actual value (phone number or email address).

---

## AI Qualification Output

The workflow returns a JSON object with three parts:

```ts
{
  score: number;          // 0–100
  tier: "Hot" | "Warm" | "Cold";
  reasoning: string[];    // bullet-point array
}
```

The frontend renders all three fields in a result card after the workflow completes.

---

## Environment Variables

### frontend/.env.local
```
TRIGGER_API_KEY=...           # trigger.dev secret key
TRIGGER_WORKFLOW_ID=...       # ID of the lead-qualifier workflow
```

### trigger.dev (set in dashboard)
```
DEEPSEEK_API_KEY=...          # DeepSeek API key
```

---

## Key Workflows

### Adding or changing qualification logic
Edit `W/lead-qualifier.ts` and the prompt in `W/prompts/qualify-lead.ts`.

### Changing the form fields
Edit `frontend/components/LeadForm.tsx` and update the input type in `W/lead-qualifier.ts` to match.

### Testing the workflow locally
Run `npx ts-node T/test-workflow.ts` with a sample lead payload.

### Deploying
- **Frontend**: push to `main` on GitHub → Vercel auto-deploys.
- **Workflow**: `npx trigger.dev deploy` from the project root.

---

## Development Order (Step-by-Step Execution Plan)

### Step 1 — Project setup & folder structure
- Create the repo on GitHub
- Initialize the project locally with the WAT folder structure (`W/`, `T/`, `frontend/`)
- Set up `CLAUDE.md` (done)

### Step 2 — trigger.dev workflow (W/)
- Create a trigger.dev account and project
- Scaffold the workflow in `W/lead-qualifier.ts`
- Write the DeepSeek prompt in `W/prompts/qualify-lead.ts`
- Test locally using the script in `T/test-workflow.ts`
- Deploy workflow to trigger.dev

### Step 3 — Next.js frontend (frontend/)
- Scaffold a Next.js app inside `frontend/`
- Build the lead input form (`LeadForm.tsx`) with all fields including the contact type/value UX
- Build the result display component (`QualificationResult.tsx`)
- Wire up the Next.js API route (`/api/analyze`) to call the trigger.dev workflow

### Step 4 — Connect frontend ↔ trigger.dev
- Set up the trigger.dev client in `frontend/lib/triggerClient.ts`
- Add env vars to `.env.local` and Vercel dashboard

### Step 5 — Deploy & test end-to-end
- Push to GitHub → Vercel auto-deploys the frontend
- Fill out the form → click Analyze → confirm result appears
