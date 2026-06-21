# Forge 2 · Edition 1 Qualifier — Kanban Build

A tiny Trello-style Kanban board: **Laravel API (SQLite) + React (Vite) UI**, built through a
two-agent loop — **Hermes** (the brain, plans + orchestrates) driving **OpenClaw**
(the hands, writes + runs code) — wired through Slack.

## What it does

- **Boards → Lists → Cards.** Create boards; each board has lists (To Do / Doing / Done by
  default); each list holds cards. Drag a card between lists to move it.
- **Card details.** Title + description, editable inline.
- **Tags.** Colour-coded labels per board, toggle on/off per card.
- **Members.** Add people to a board, assign a card to one of them.
- **Due dates.** Set a due date on a card; overdue cards are flagged red in the UI.
- **Bonus:** comments on a card, and an email alert (`php artisan cards:send-due-alerts`)
  for cards due soon.

## Models used (free stack only)

| Agent | Role | Model | Why |
|---|---|---|---|
| Hermes | Planning / orchestration | Groq `openai/gpt-oss-120b` (fallback: Gemini `gemini-2.5-flash`) | Needs to reason about task breakdown and keep a plan coherent across steps — a stronger model is worth it here, free tier is generous enough for low-frequency planning calls. |
| OpenClaw | Coding / execution | Ollama `qwen2.5-coder` (fallback: Groq `llama-3.3-70b-versatile`) | Code-execution calls are frequent; running a coder-tuned model locally on Ollama avoids burning the low free-tier TPM/RPM limits on Groq for high-volume work. |

See `ARCHITECTURE.md` for the full routing/fallback rationale and the Slack channel scheme.

## Run instructions

### Backend (Laravel API)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan serve   # http://localhost:8000
```

API base: `http://localhost:8000/api` — try `GET /api/health` and `GET /api/boards`.

### Frontend (React + Vite)

```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:8000/api
npm install
npm run dev             # http://localhost:5173
```

### Bonus: due-date email alerts

```bash
cd backend
php artisan cards:send-due-alerts --days=1
```

Uses `MAIL_MAILER=log` by default (no real SMTP needed for proof-of-concept — check
`storage/logs/laravel.log` for the rendered email). Swap in a free Mailtrap/Resend SMTP
in `.env` to actually deliver mail.

## Live URL

- Frontend: `<fill in after deploying to Vercel/Netlify>`
- API: `<fill in after deploying to Render/Railway, or note "local only + video" per the handbook fallback>`

## Repo contents checklist (per the handbook, §08)

- [x] `README.md` — this file
- [x] `ARCHITECTURE.md` — agent roles, Slack scheme, model routing
- [ ] `agent-log.md` — **fill this in with your real chat exchanges** (template provided)
- [ ] `slack-export/` or screenshots — Slack round-trip test + autonomous run proof
- [x] `skills/status-report/SKILL.md`
- [x] `backend/.env.example`, `frontend/.env.example` (no real secrets committed)
- [x] `/backend` (Laravel) + `/frontend` (React)
- [ ] `/video` — link to your 60–90s walkthrough

## Tech notes

- DB is SQLite — zero setup, just `touch database/database.sqlite`.
- CORS is restricted to `FRONTEND_URL` in `backend/.env` (defaults to
  `http://localhost:5173`) — update it to your deployed frontend URL too.
- Drag-and-drop uses native HTML5 DnD (no extra library) — keeps the bundle small and the
  agent-written code easy to audit.
