# CLAUDE.md - lov-as

Rules for anyone working on løv.net, human or agent. [README.md](README.md) (Norwegian) explains the site, its parts and how to build them; [PROCESS.md](PROCESS.md) is how one change goes from idea to live. This file is the short rulebook and the traps.

## What this is

The website of Løv AS, cl's private investment company: a front page, a fictional organisation chart in 3D (`org.html`, with the flat fallback `org-2d.html`) and a privacy page. Static files in `site/`, served from the folder `www-lov` on a Domeneshop web host as [løv.net](https://xn--lv-lka.net/) (punycode `xn--lv-lka.net`). No server code. The repo is public. It has nothing to do with Placepoint.

## Hard rules

1. **The repo is public.** Never commit the web host's user or host name (it lives in `.publish-host`, which git ignores), a token, or anything about cl beyond what the site itself shows. Before every push, grep the diff for the host name.
2. **Nothing about a visitor is stored.** No cookies, and no `localStorage` except `lovMotion` (the motion switch). Pictures in Visualiser never leave the browser: "Jeg vil IKKE lagre noe på serveren" (cl). Anything new sent to Google Analytics gets a sentence on `site/personvern.html` in the same PR.
3. **Titles live in one place:** `const ORG` in `site/org-2d.html`. Never edit `site/org.html` or anything in `site/en/`; `python3 src/build.py` builds them. The English pages are the Norwegian ones with the words exchanged: every title has a line in `src/titles-en.tsv` (Norwegian, tab, English; puns are rewritten, not translated), and all other text is a pair in `src/build.py`. The build stops on a title without a line or a pair that no longer matches. A title appears once unless it is in `SEVERAL`, and every name in `DOTTED_PAIRS` and `DOTTED_HUBS` must exist.
4. **Figures come from the script.** After any change to the title list, run `node tools/figures.mjs` and copy what it prints into the README: the Nøkkeltall table, the Mermaid figure, the leader table, "N par som er valgt for hånd" and the sentence on how many dotted connections are defined and drawn. Never type a figure.
5. **Bump the build tag** (`build YYYY-MM-DDx` in `src/org-app.js`) on every change to the 3D page, so `org.html?debug` shows which build is live.
6. **Main equals live.** A change is done when every file in `site/` on main is byte-identical to løv.net: `tools/publish.sh` with no arguments checks all of them.
7. **Ask before uploading or merging**, unless cl has said yes to it in the session. Changes reach main only through a PR; a hook refuses a push to main.
8. **Look at it before calling it done**, in a browser at 1440×900 and at 390×844 with mobile and touch. Screenshots for cl go in `~/Downloads/YYYY-MM-DD - Løv AS skjermbilder/`.

## Traps

- **A local test counts in Google Analytics.** `stats.js` has no host check. In a test browser, block the tag before the page loads (with chrome-devtools: `navigate_page` with this `initScript`):
  ```js
  const ac = Node.prototype.appendChild; Node.prototype.appendChild = function (n) { return n && n.src && String(n.src).includes("googletagmanager") ? n : ac.call(this, n); };
  ```
  Events still land in `dataLayer`, so they can be read there.
- **The host sends no `Cache-Control`.** A browser can run the old `stats.js` for minutes after an upload. Before judging a live test, fetch with `{ cache: "reload" }` and load the page from `about:blank`; going from `org.html#a` to `org.html#b` does not reload anything.
- **`node --check src/org-app.js` always fails:** the file is a fragment that ends in `</script>`. Check the built page in a browser.
- **Headless Chrome can't render narrower than about 500 px** with `--window-size`. Phone checks use device emulation (chrome-devtools `emulate` with `390x844x3,mobile,touch`) or `docs/shoot.mjs … phone`.
- **A dotted connection that lands on an existing one, or on its own title, is dropped without a word.** `tools/figures.mjs` prints both counts.
- **Test hooks:** `window.__org` holds `Graph`, `nodes`, `links`, `setFocus`, `decree`, `visualise`, `snapshot` and `state`.
- **Placepoint's rules don't apply** (Linear issues, the `placepoint-style` skill), except the general ones: Conventional Commits, PRs in English, no secrets.

## Google Analytics

- Account "Løv AS" (`accounts/418642690`), property "løv.net" (`properties/567460332`, Europe/Oslo, NOK), web stream `16484712393`, measurement ID `G-NF20ZTNH5B`. Enhanced measurement is on; event data is kept for two months, the default.
- `site/stats.js` is cookieless, after [mySociety's recipe](https://github.com/mysociety/cookieless_ga4) but changed: the `_ga` cookies the tag writes are kept in the page's memory, so the hits of one page view share a client id and the next page view gets a new one. "Users" in the reports means page views.
- The chart sends `select_content` (`content_type`: `tittel`, `delt lenke` or `bilde`; `content_id`: the title) and `share` (`method`: `delingsark`, `lenke kopiert`, `bilde delt` or `bilde lagret`). A sharing sheet closed without sharing is not counted.
- **Admin changes** go through the [Analytics Admin API](https://developers.google.com/analytics/devguides/config/admin/v1) with a short-lived token cl grants from a phone through this link (implicit flow with the OAuth 2.0 Playground's client, scope `analytics.edit`):
  `https://accounts.google.com/o/oauth2/v2/auth?client_id=407408718192.apps.googleusercontent.com&redirect_uri=https%3A%2F%2Fdevelopers.google.com%2Foauthplayground&response_type=token&scope=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fanalytics.edit`
  cl pastes the address the link lands on. Keep the token in a scratchpad file only, never print it, delete the file when done, and remind cl to remove "OAuth 2.0 Playground" at https://myaccount.google.com/connections. The token lasts an hour. The same Google account reaches Placepoint's Analytics: touch only Løv AS, and never repeat a Placepoint figure seen on the way. Reading a token out of cl's Safari is refused by the auto-mode classifier; don't try again.
