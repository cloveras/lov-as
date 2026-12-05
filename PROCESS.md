# PROCESS.md - lov-as

How one change goes from idea to live. The rules behind the steps are in [CLAUDE.md](CLAUDE.md); the commands to build are in [README.md](README.md#bygge-endre-og-publisere).

```mermaid
flowchart LR
  a["Branch from main"] --> b["Change and build"]
  b --> c["Figures and README"]
  c --> d["Look at it locally"]
  d --> e["Upload"]
  e --> f["Check løv.net"]
  f --> g["PR and merge"]
  g --> h["Main equals live"]
```

1. **Branch.** `git fetch origin --prune`, then `git checkout -b cl/<topic> origin/main`. One topic per branch.
2. **Change and build.** Titles in `site/org-2d.html`; markup and CSS in `src/org-head.html`; behaviour in `src/org-app.js` (bump the build tag). Then `python3 src/build.py`, which also builds the English pages in `site/en/`: a new or changed title needs its line in `src/titles-en.tsv`, and a changed Norwegian text needs its English pair in `src/build.py`. Before adding titles, grep the list for each one: a duplicate stops the page.
3. **Figures and README.** `node tools/figures.mjs`, and copy its figures into the README. A new department gets a row in the leader table, a line in the Mermaid figure, a section with a picture, and an entry in the `titles` list of `docs/shoot.mjs`.
4. **Look at it locally.** `(cd site && python3 -m http.server 8765 --bind 127.0.0.1 &)`, then one browser tab at 1440×900 and at 390×844 (mobile, touch), with the Analytics tag blocked (CLAUDE.md, "Traps"). Choose the new titles, read the console, take the screenshots. Stop the server afterwards: `lsof -ti tcp:8765 | xargs kill`.
5. **Upload**, after cl's yes: `tools/publish.sh <paths as in site/, such as en/org.html>`. It warns if the server held something other than main, copies, waits and compares the bytes on løv.net with the local ones.
6. **Check løv.net** in the browser, loaded fresh (CLAUDE.md, "Traps"): the change is there, the console is empty, and if Analytics was touched, the hits to `google-analytics.com/g/collect` carry the right event, parameters and client id, while `document.cookie`, `localStorage` and `sessionStorage` stay empty.
7. **PR and merge.** Commit (Conventional Commits, English), `git fetch`, check that the branch is on top of `origin/main`, read `git diff --stat origin/main...HEAD`, grep the diff for the host name, push, and open the PR: `# Links`, `# Description` with one clause per line, then `Verified:` and `Not verified:`. Squash-merge with `--delete-branch`.
8. **Main equals live.** `git checkout main && git pull --ff-only`, then `tools/publish.sh` with no arguments: every file should say `same`.

Uploading before the merge lets the PR say what was checked live. If a PR is closed instead, upload main's files again.
