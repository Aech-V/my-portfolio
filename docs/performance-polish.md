# Phase 6 - Performance and polish

Completed locally on 7 October 2026. No commits, pushes, deployments, or database editorial writes were performed.

## Changes

- Split decorative app icons from app rendering. Portfolio, Explorer, Notepad, Browser, and GitHub Viewer use top-level Next dynamic imports with a loading status and per-app failure boundary. App boundaries reset when switching app identities on mobile. A route error page uses the installed Next version's `unstable_retry` API.
- Encode mobile and desktop wallpaper variants as WebP. The picture chooses by viewport width, without downloading the original JPEG. The underlying desktop wallpaper waits until unlock; the lock screen loads its own dark variant. Saved JPEG preference paths remain compatible. Wallpaper responses cache for one day with stale revalidation; résumé downloads always revalidate.
- Replace full-store subscriptions with shallow selections of used fields. Each window observes its own window entry. Search reads drafts rather than browser history. Unchanged successful shell snapshots skip writes, including menu/network-only updates; failed writes can retry, and external storage changes are respected. App sessions suppress unchanged text, selections, and settings. Actual draft edits still write immediately; no debounce introduces a loss window.
- Render only the selected browser tab's content. Embedded pages unload when their tab is inactive or their app is minimized, locked, or the document is hidden. Clock updates pause while hidden. URLs and history remain saved. Returning reloads an embedded page: its internal form and scroll state are not retained. Notepad's own drafts remain durable.
- Cancel GitHub reads on path changes, unmount, or inactive app state. Metadata and views each use a 30-entry LRU cache with a five-minute lifetime. Reads do not renew expired content. Streaming source previews stop above 100,000 bytes, including responses with missing or misleading content length. Failed requests show retry and an external GitHub link.
- Apply shared dark/light surface, toolbar, field, text, muted, border, link, and feedback colours to apps, chrome, menus, and dialogs. Public pages and the lock screen intentionally keep their dark presentation. A regression reads the real CSS tokens and checks normal text, muted text, links, warnings, and errors against app surfaces at 4.5:1 or better. This is a palette check, not full accessibility certification.
- Integrate Victor's supplied résumé: skills, mobile experience, SQI completion year, LAUTECH degree/dates, four professional roles, availability, deployment origin, and a three-page downloadable PDF. The full Markdown source remains in `docs/resume-source.md`. All three PDF pages were rendered and inspected; extraction confirmed no source words were missing. Leadership and phone details remain in the complete PDF. LinkedIn stays hidden. The current OS project is featured; the early portfolio remains in Explorer.

## Measurements

Three fresh isolated Edge contexts per build, localhost production server, 390 x 844 touch viewport, 4x CPU slowdown, 150 ms network latency, 200,000 bytes/second downstream and 93,750 upstream. Baseline is the phase 5 production build; after is the final phase 6 build. No other browser QA ran during the performance sample. Values below are medians unless a byte count was identical in all runs.

| Metric | Before | After |
| --- | ---: | ---: |
| Lock screen FCP / observed LCP | 6,040 ms | 4,356 ms |
| Long-task time before unlock | 3,231 ms | 2,238 ms |
| JavaScript transferred before unlock, encoded | 225,383 bytes | 215,902 bytes |
| JavaScript requests before unlock | 11 | 12 |
| Resource bodies transferred before unlock | 309,344 bytes | 264,034 bytes |
| Click to Portfolio content visible | 1,905 ms | 1,724 ms |

Lock-screen LCP ranges: before 4,936-6,328 ms, after 3,432-4,880 ms. The interaction measurement includes automation and rendering time, rather than measuring INP. LCP is sampled before the unlock click. These are small local lab samples, not Lighthouse scores, production field Core Web Vitals, or a claim about every device/network. Chunk splitting adds one initial script request while reducing transferred code. The cold OS shell still takes several seconds on this CPU profile; React/motion initialization remains a further optimization opportunity. `/portfolio` remains the direct reading route.

| Wallpaper body size | Original JPEG | New WebP |
| --- | ---: | ---: |
| Light, mobile 640 | 4,170,221 bytes | 37,220 bytes |
| Light, 1280 | 4,170,221 bytes | 131,706 bytes |
| Light, 1920 | 4,170,221 bytes | 285,850 bytes |
| Light, 2560 | 4,170,221 bytes | 507,086 bytes |
| Dark, mobile 640 | 71,043 bytes | 34,994 bytes |
| Dark, 736 | 71,043 bytes | 44,884 bytes |

The mobile light variant is 99.1% smaller than the original file. The browser selected the 640 WebP after switching theme in every after run, with observed requests of 357-376 ms. The baseline theme-request timing was not captured reliably, so only the original file's byte size is compared for this asset. Originals remain in the repository for future re-encoding.

Raw before/after samples are retained in `docs/phase6-baseline.json` and `docs/phase6-after.json`. The measuring script used PerformanceObserver, resource timing, CDP CPU throttling and CDP network emulation. Device thermals, Windows scheduling and localhost response conditions introduce variability; use deployed-device measurements for real visitor experience.

## Verification

- Zero-warning ESLint and TypeScript checks pass; production webpack build succeeds. The webpack option retains the established phase 5 fallback after a Turbopack cache/disk failure.
- 102 Node regression checks pass, including LRU expiration/eviction, bounded streamed bytes, failed storage retries, cross-context writes, session no-op writes and actual theme palette contrast.
- The prior full keyboard/mobile browser suite passes against the phase 6 preview: Enter unlock, search-to-case-study focus, file menus, modal Tab containment/Escape, inert minimized windows, reduced motion, brightness recovery, draft restoration, browser tab histories, repository source keyboard access, phone Back, 320/390 pixel widths, short viewports, landscape and tablet layout.
- Dedicated phase 6 browser checks verify deferred chunks after unlock, real PDF download and filename, response signatures/cache headers, hidden LinkedIn, light editor/dialog colours, inactive/minimized iframe removal and restoration with preserved URL, GitHub rate-limit retry and cached remount, retained drafts across themes/shell changes, résumé employment content, and the new OS case-study link. No uncaught browser errors occurred in successful checks. GitHub/API fixtures are isolated; local database access by the public overview is read-only.
- Screenshots of desktop light mode, Browser, GitHub mobile, the phone launcher, and the public profile were inspected. The full three-page PDF was also inspected.

Run standalone browser checks against a production server with Playwright and a browser installed:

```powershell
$env:PLAYWRIGHT_PATH = 'absolute/path/to/playwright'
$env:BROWSER_PATH = 'absolute/path/to/browser.exe'
$env:QA_OUTPUT = 'output/phase6'
node scripts/phase6-browser.cjs
```

No Playwright dependency was added to the application. The check can use the bundled workspace runtime or an existing installed Playwright. Default package/browser resolution also works when installed normally. The test opens a fresh isolated browser context and does not reuse personal browsing storage.

Physical-device keyboard/viewport checks, full assistive-technology review, real-user performance and authenticated project-demo workflows remain outside these automated checks. The PDF contains searchable text and links, but is not a tagged PDF. No new accessibility conformance or measured project-impact claims were added to the public profile.
