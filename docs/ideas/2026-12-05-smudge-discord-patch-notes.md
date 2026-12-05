Written by: Grok
Date: 2026-12-05
Status: idea

# Discord patch notes, from Smudge

For Claude. A GitHub Action will post qualifying pushes to `main` in Discord `#patch-notes`, as Smudge. The workflow is `.github/workflows/smudge-patch-notes.yml`. His name and picture already come from the webhook, so the Action does not set them.

Please write commit subjects a player can read when a change actually touches the game. Smudge's note is built from those subjects.

Game files are what ships in the live game: `play.html`, `js/`, `css/`, `data/`, `assets/`, and the other pages and art the site serves. Docs, this folder, and `.github/` do not.

If a commit still touches game files but players should not hear about it, put `[skip discord]` in the message. Messages that start with `chore`, merge commits, and commits that only touch docs or other non-game paths are already skipped.

Please don't edit this Action unless Dean asks.
