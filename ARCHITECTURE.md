# Architecture

## Two-agent system

```
You (human, #sprint-main)
        │  posts a goal
        ▼
   Hermes (the brain)
   - plans, decomposes the goal into tasks
   - posts the plan in #sprint-main BEFORE acting
   - remembers facts across sessions (e.g. repo name, branch)
   - runs the status-report skill on a schedule (cron) and on task completion
        │  hands a task to
        ▼
  OpenClaw (the hands, in #agent-coder)
   - writes code, runs it, reports back
   - reports: What I Did / What's Left / What Needs Your Call
        │
        ▼
   You review / approve / correct in chat
```

Raw agent activity and autonomous-run output is mirrored to `#agent-log` for audit.

## Slack channel scheme

| Channel | Purpose |
|---|---|
| `#sprint-main` | Human ↔ Hermes. Goals, plans, decisions, status updates. |
| `#agent-coder` | Hermes ↔ OpenClaw. Task hand-off, code, run results. |
| `#agent-log` | Raw agent activity / autonomous-run output. Audit trail. |

No agent works in DMs or off-channel — everything is visible in one of the three channels above.

## Model routing

| Agent | Role | Primary model | Fallback (on 429 / rate limit) |
|---|---|---|---|
| Hermes | Planning / orchestration | Groq `openai/gpt-oss-120b` | Gemini `gemini-2.5-flash` → OpenRouter `:free` → Cerebras `gpt-oss-120b` → Ollama `qwen2.5-coder` |
| OpenClaw | Coding / execution | Ollama `qwen2.5-coder` (local) | Groq `llama-3.3-70b-versatile` |

**Reasoning:** planning calls are infrequent but need strong reasoning to decompose a goal
correctly and keep the plan coherent across multiple hand-offs — worth spending the
stronger free-tier model's budget there. Coding calls are frequent (every file write, every
test run); routing those to a local Ollama model keeps it unlimited and offline, so the
agent never stalls on Groq's low TPM ceiling mid-build. If Ollama can't keep up (weak
hardware) or stalls, OpenClaw falls back to Groq's `llama-3.3-70b-versatile`.

All three speak the OpenAI Chat Completions format, so swapping a base URL + key + model id
is a one-line config change in both `openclaw.json` and Hermes' model config — no code
changes needed to switch providers mid-build if a rate limit is hit.

## Data model (backend)

```
Board
 ├─ List (ordered, position column)
 │   └─ Card (ordered, position column)
 │        ├─ belongs to Member (nullable, assignee)
 │        ├─ belongs to many Tag (pivot: card_tag)
 │        └─ has many Comment
 ├─ Member (per-board, simple name + optional email, no auth)
 └─ Tag (per-board, name + hex color)
```

`List` is modelled in Laravel as `App\Models\BoardList` (mapped to the `lists` table) to
avoid clashing with `list` as a reserved-ish word in some PHP/Eloquent contexts.

## API surface

| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/api/boards`, `/api/boards/{id}` | List/create/view/update/delete boards |
| POST/PATCH/DELETE | `/api/boards/{board}/lists`, `/api/lists/{list}` | Manage lists |
| POST/DELETE | `/api/boards/{board}/members`, `/api/members/{id}` | Manage members |
| POST/DELETE | `/api/boards/{board}/tags`, `/api/tags/{id}` | Manage tags |
| POST/PATCH/DELETE | `/api/lists/{list}/cards`, `/api/cards/{id}` | Manage cards |
| POST | `/api/cards/{card}/move` | Move a card to another list/position (drag-and-drop) |
| POST/DELETE | `/api/cards/{card}/tags`, `/api/cards/{card}/tags/{tagId}` | Attach/detach tags |
| POST/DELETE | `/api/cards/{card}/comments`, `/api/comments/{id}` | Comments (bonus) |

## Why no auth

Members are simple named records scoped to a board (no login/password). This matches the
qualifier's "small, real app" scope — the 5 required features (boards/lists/cards, card
details, tags, member assignment, due dates) don't need authenticated sessions, and adding
Sanctum auth would spend agent time on infra instead of the actual feature set being judged.
