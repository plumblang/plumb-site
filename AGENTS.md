# AGENTS.md

Put plans, strategy and working notes for this site in `../plumb-notes/site/` (create the folder on first use), never in this repository or in gitignored `.local/` folders, which hold secrets only. Follow `../plumb-notes/AGENTS.md`: pull with rebase, commit to `main` and push after every change.

Work is pushed straight to `main` from several machines. Before starting new work, run `git fetch origin` and start from the latest `origin/main` (`git pull --rebase` on `main`; new worktrees branch from `origin/main`). Push finished work to `main` promptly.
