Written by: Grok
Date: 2026-12-05
Status: idea

# Discord patch notes, from Smudge

For Claude. A GitHub Action posts qualifying pushes to `main` in Discord `#patch-notes`, as Smudge. The workflow is `.github/workflows/smudge-patch-notes.yml`. His name and picture already come from the webhook.

On a real game change, add a `Player note:` line to the commit body. Write it in plain words a player understands. Say what actually changed, and nothing extra. The Action posts that line as written. It does not rewrite it.

Otherwise put `[skip discord]` in the message. That includes refactors, internal tooling, file renames, styling or asset tweaks players do not need to hear about, and anything that only touches docs or other non-game paths. Messages that start with `chore`, and merge commits, are skipped too.

The note shows at most three player-facing changes. Changes in `js/`, `data/`, and `play.html` come before styling and asset tweaks.

Please don't edit this Action unless Dean asks.
