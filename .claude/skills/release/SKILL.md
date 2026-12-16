---
name: release
description: Open the release pull request from develop into main, titled "[DEV TO MAIN] Prod deployment DD-MM-YYYY", with a description listing the PRs it ships. Use whenever the user asks to release, deploy to prod, or raise an MR/PR from develop to main.
argument-hint: '[DD-MM-YYYY]'
---

# Release

Opens one pull request from `develop` into `main`, with a title and a description. Nothing else:
no pushes, no merges, no doc changes.

`$ARGUMENTS`, if given, is the release date as `DD-MM-YYYY`. Without it, use today's date.

## Fixed facts about this repo

- GitHub repo: `task-deck/task-deck-frontend`. Pass `--repo task-deck/task-deck-frontend` to every `gh` command.
- Base: `main`. Head: `develop`.
- Feature PRs land on develop as merge commits: `Merge pull request #<n> from task-deck/<branch>`.

## Rules

- Never push to `develop` or `main`, never merge the PR, never force-push.
- Don't commit or change any files.
- Ask once, with `AskUserQuestion`, before creating the PR.

## Steps

### 1. Preflight

- `gh auth status`. If not logged in, tell the user to run `! gh auth login` and stop.
- `git fetch origin develop main --quiet`
- `git log --oneline origin/main..origin/develop`. If it's empty, say there is nothing to release and stop.
- `gh pr list --repo task-deck/task-deck-frontend --base main --head develop --state open --json number,title,url`.
  If a release PR is already open, report its link and stop (offer to update its description instead).

### 2. Collect what's shipping

- Included PRs: `git log --merges --format='%s' origin/main..origin/develop`, take the `#<n>` from each
  `Merge pull request #<n> from …` line, then
  `gh pr view <n> --repo task-deck/task-deck-frontend --json number,title,url,author`.
- Direct commits on develop that didn't come through a PR:
  `git log --no-merges --first-parent --format='%h %s' origin/main..origin/develop`. List them separately.
- Notes for whoever deploys (from `git diff origin/main...origin/develop`):
  - `package.json` / `pnpm-lock.yaml` changed → dependencies changed, run `pnpm install`.
  - New `import.meta.env.VITE_*` names (compare
    `git grep -ohE 'import\.meta\.env\.VITE_[A-Z0-9_]+' <ref> -- src` on both branches) → env vars to set in the
    deploy config. Never read `.env` / `.env.*` files.
  - A Zustand `persist` store's `version` changed → users are signed out or reset once after deploy.

### 3. Draft

- **Title:** `[DEV TO MAIN] Prod deployment DD-MM-YYYY`
- **Body:**

```
## Release DD-MM-YYYY

Merges `develop` into `main` for production deployment.

## Included PRs
- #<n> <PR title> (@<author>)
- …

<"## Direct commits" section with `<sha> <subject>` lines, only if any>

## Deployment notes
- <dependency / env var / persisted store notes from step 2, or "None">

## Checklist
- [ ] Verified on the dev environment
- [ ] Env vars set in the production deploy config (if any)

<attribution line the session asks for>
```

### 4. Confirm once

Show the title and the body in a single `AskUserQuestion` ("Create the PR" / let the user edit via "Other").

### 5. Create the PR and report

Write the body to a file in the scratchpad, then:

```
gh pr create --repo task-deck/task-deck-frontend --base main --head develop \
  --title "[DEV TO MAIN] Prod deployment DD-MM-YYYY" --body-file <tmp file>
```

Report the PR link and the list of included PRs. Don't merge it.
