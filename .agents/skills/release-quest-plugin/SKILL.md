---
name: release-quest-plugin
description: Review and merge the automated KanColle quest data update PR (bot/data), and optionally release poi-plugin-quest-info-2 via Changesets. Use when asked to merge quest data updates or publish a release.
---

# Quest Data Update & Release

## Context

`poi-plugin-quest-info-2` is a poi plugin displaying KanColle (Kantai Collection) quest data from two upstream sources:
- **Kcwiki** (`kcwikizh/kcQuests`): Simplified Chinese quest info and new quest IDs.
- **Kcanotify** (`antest1/kcanotify-gamedata`): quest data in 5 languages (zh-CN, zh-TW, ja, en, ko).

Scheduled CI (`update.yml`) opens a `bot/data` PR with a changeset and a quest diff in the PR description. Merging it triggers `release.yml` to create/update the `changeset-release/main` (`Version Packages`) PR, which publishes to npm when merged.

## Workflow

If anything fails or looks suspicious at any step, **stop immediately and report the issue**.

1. **Confirm release intent**: Only release if the user explicitly asks to. Default to **no release**—if unspecified, stop after merging the data PR and let the user decide.
2. **Find the data update PR**:
   ```bash
   gh pr list --base main --head bot/data --state open --json number,title,url,body
   ```
   If none is open, stop.
3. **Review the diff & CI**:
   - Read the quest diff in the PR description (`### <Source> · <Locale> · +A / −R / M modified`).
   - Verify changes are simple, **human-readable** quest updates—flag garbled text, leaked wiki/template markup (e.g. `| key = value`), or shifted/mismatched fields indicating upstream parse bugs.
   - Flag **abnormally large** changes: >20 quests changed in one source/locale, or a truncated section (`…`, >7,000 chars). (Normal updates touch ~1–15 quests; past anomalies hit 50–300+.)
   - Check CI (`gh pr checks <num>`). If the diff looks clean and CI passes, squash-merge (`gh pr merge <num> --squash`).
4. **Release (only if requested)**:
   - Wait briefly for `Release` on `main` to open/update the version PR, then find it:
     ```bash
     gh pr list --base main --head changeset-release/main --state open --json number,title,url
     ```
   - Wait for its CI (`gh pr checks <num> --watch`), squash-merge when green, and wait for the `Release` workflow on `main` to finish.
5. **Summarize**:
   - Report **which data source(s)** updated (Kcwiki / Kcanotify) and briefly summarize **what quest data changed**.
   - If released, also report the **published version**.
