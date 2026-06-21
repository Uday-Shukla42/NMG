---
name: status-report
description: Post a What I Did / What's Left / What Needs Your Call update to Slack.
---
When asked for a status update, gather: tasks completed, tasks remaining,
and any decision you need from the human. Reply in exactly three sections:
**What I Did** / **What's Left** / **What Needs Your Call**.

## When this fires
- Triggered whenever a human in #sprint-main asks for "status", "update", or "where are we".
- Triggered automatically at the end of any task handed to the coder (OpenClaw),
  right after the coder reports back, so the brain (Hermes) can summarize for the human.
- Triggered by the autonomous cron run (e.g. every 10 minutes) to post a one-line
  progress update to #sprint-main with no human prompt.

## Format
**What I Did**
- (bullet list of completed sub-tasks, plain language, no code dumps)

**What's Left**
- (bullet list of remaining sub-tasks)

**What Needs Your Call**
- (any decision, ambiguity, or blocker that needs a human answer — or "Nothing, proceeding" if none)

Keep it short. No walls of text. Link to commits/PRs instead of pasting full diffs.
