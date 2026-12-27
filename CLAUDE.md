# Lazer Learning Lab: instructions for Claude

## Handoff after every response that changes files (user's standing rule)

At the end of every response that changes files, overwrite `handoff.md` in the repo root. Commit it together with that response's other changes.

It must cover these sections:

- **Goal**
- **Where we are now**
- **Files we are working on now**
- **What changed**
- **Limits** (include anything only partly fixed or not yet verified)
- **What comes next**

Keep it accurate: list only work that a check actually confirmed, never work that was merely attempted.

At the start of a session, or after a context reset, read `handoff.md` first and continue from it, instead of rebuilding the context from memory.

## Patches must be verified

When the user asks for a fix, check it in Playwright (1280 and 375 px) before you call it done. Say plainly if it is unchanged or worse.

## Standing rules

**Research and content**

- Never guess or fabricate. Omit blank fields; no "Not on record", "Not yet verified" or "Not yet established" on exhibit pages (only in policy.html).
- Research with Firecrawl and Wikidata SPARQL. On a 429, wait 62–65 s. Never change the user agent to get around rate limits.
- Skip articles with accuracy tags, and check high revert-risk revisions.

**Privacy and secrets**

- No secrets in chat or in git. The Netlify token and the Perplexity key were declined; never ask for them again.
- Keep the user's email private.

**Scripts**

- Allowed: `scripts/rebuild_all.py`, `scripts/build_campus.py`, `scripts/t30`, `scripts/t33p3`, `scripts/t34`, and `scripts/t35` through `scripts/t54`. Checking tools are in `qa/tools`.
- Never rerun `qa/build-az-pages.py`, `qa/build-az-taxa.py`, `qa/build-regulations.py`, a standalone `qa/build-museum-cast.py`, or other data-overwriting `qa/build-*.py`.

**Visual identity**

- Obsidian/navy with gold #d8b46a.
- Lavender only in Wing 07. Never violet.

**Leave untouched**

- The terms, privacy and cookies pages, including their "Last updated" stamps.
- data.js "names read 9 December 2026".
- The Dec 9 changelog order.
- "Republic of Singapore".

**Workflow**

- On "report": stop and give a detailed report.
- Continue from batch to batch; ask only before something irreversible or public.
- End commit messages with the attribution lines that the current session gives you. Do not reuse a session link from an older chat.
