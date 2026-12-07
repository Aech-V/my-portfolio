# Portfolio OS

A personal portfolio presented as a Windows-inspired desktop, with a fullscreen mobile shell. Built with Next.js 16.2.12, React 19, TypeScript, Zustand, Tailwind CSS 4, Framer Motion, and MongoDB/Mongoose.

## Run locally

Use Node.js 22 and npm. Install the locked dependencies, then copy `.env.example` to `.env.local` and fill in your own values:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The routes include `/` (portfolio OS), `/portfolio` (shareable profile/work overview), `/projects/[id]` (public case studies), `/start` (browser home), and `/admin` (editorial dashboard).

- `MONGODB_URI` connects to the published portfolio database.
- `ADMIN_SECRET_KEY` authorizes editorial operations. Keep it server-side and never commit `.env.local`.
- Without database configuration, personal notes and app sessions still work. Published-content requests return errors with retry controls.
- A missing or blank admin secret disables login and writes with HTTP 503. Missing/incorrect request credentials return HTTP 401.
- The lock screen is a visual interaction, not admin authentication. The admin key lives only in the dashboard's memory and is not persisted in app sessions.

## Architecture

| Module | Responsibility |
| --- | --- |
| `src/lib/app-registry.ts` | Supported app IDs, launcher labels, colors, default titles, window geometry |
| `src/components/os/AppRenderer.tsx` | Typed renderer and icon mappings shared by desktop/mobile |
| `src/store/useOSStore.ts` | Window lifecycle, distinct focus/history/launch state, menus, hardware signals, personalization |
| `src/store/useAppSessionsStore.ts` | Durable Notepad drafts, browser tabs/history, Explorer view/location, repository paths |
| `src/store/useVisitorFilesStore.ts` | Explicitly saved personal notes/folders, with write-before-memory semantics |
| `src/store/useContentStore.ts` | Shared published queries, concurrent-request deduplication, retained data on errors, invalidation/retry |
| `src/lib/api-client.ts` | HTTP/application-success checks and consistent client errors |
| `src/lib/web-address.ts` | HTTP/HTTPS validation, exact-origin classification, GitHub repository parsing |
| `src/app/api/*` | Public published reads and guarded editorial writes |

Only implemented apps appear in launchers: Portfolio, File Explorer, Notepad, Browser, and GitHub Viewer. A fresh unlock shows the desktop or mobile Home without opening an app; existing app sessions retain their focus. Open Portfolio from its launcher to read the bio. Start and Quick Settings are shell overlays. Terminal and Settings remain future work.

## Profile and case studies

The public profile lives in `src/lib/portfolio-profile.ts`. The original four supplied projects and the current Developer Portfolio OS live in `src/data/curated-projects.ts`, with source-based summaries, roles, architectural decisions, implementation outcomes, and direct demo/source links. Their public routes work without MongoDB. Both Synced repositories are linked. The early portfolio is identified as an interface project with placeholder copy in its original demo; sample metrics are not reused as personal claims.

The lock screen introduces Victor and offers direct entry or a link to the shareable overview. The OS Portfolio app shows skills, his completed fullstack software engineering course at SQI College, project-based experience, contact/profile links, and featured projects. LinkedIn is hidden until a URL is supplied. File Explorer and public pages share a case-study renderer. `/portfolio` provides a supplementary reading path while the OS remains the main experience, and includes a no-JavaScript navigation path from `/`.

MongoDB projects supplement the curated set. The editor supports featured order, role, timeline, problem, decisions, outcomes, lessons, and extra source URLs. It validates new fields before connecting or writing, preserves omitted fields from older clients, and keeps all existing admin guards. Known repository duplicates are suppressed in visitor lists; database-ID links still work. Curated entries are edited in source, not the database editor. No database records were migrated or changed for Phase 3.

Public pages have project/profile metadata. Missing project IDs return a not-found page; a database outage shows an unavailable state instead. Profile and curated work stream immediately on the overview while additional database content loads. `siteUrl` uses the deployment origin provided in Victor’s résumé for absolute canonical metadata. The résumé download, skills, employment, and education now use the supplied résumé. LinkedIn remains hidden until its URL is configured.

See [content evidence and maintenance notes](docs/project-content.md) for source review, link checks, and the limits of verification.

## Sessions and data

- `portfolio-os-v2` holds shell preferences and open-window state. Existing shell storage is migrated, unsupported app IDs are filtered, and invalid focus is repaired.
- `portfolio-app-sessions-v1` holds app state. Unsaved drafts survive closing, locking, shell switches, and reloads; use **Open notes and drafts** in Notepad to return to another draft. Opening the same published note does not overwrite its dirty draft.
- `portfolio-personal-files-v1` holds deliberately saved notes/folders. Saving a published note creates a personal copy. Personal files never mutate MongoDB and do not sync between devices.
- Clearing site storage removes local files and sessions. If storage is full/unavailable, drafts remain in memory with an error; they are not guaranteed to survive leaving the page. Corrupt session storage is preserved instead of overwritten.
- Cut/paste preserves the original personal file's identity and contents. Failed storage writes preserve the original file. Nonempty folder copies/deletes and cyclic moves are rejected.
- Published notes/folders/projects are publicly readable. Database mutations require `x-admin-key`. System folders and project-linked documentation have additional protections.
- Content queries are cached for the current context. Successful editorial operations invalidate queries, and a storage notification refreshes other open portfolio contexts. Failures retain previously loaded data and expose retry.
- Browser launch entry points use one URL policy. Only `/start` and `/admin` may be embedded as internal pages. Mobile external URLs open in the real browser. External sites may prohibit desktop embedding; **Open externally** provides a direct alternative.
- Browser Home renders directly in the simulated browser, so search uses the parent app session rather than a separate iframe store.
- GitHub previews cancel outdated and hidden-app requests, keep at most 30 views and 30 metadata entries for five minutes, and bound source downloads to 100,000 bytes while streaming. Errors expose retry. Authentication, private repositories, binary previews, and cross-origin iframe history tracking are not supported.

## OS experience

Desktop windows move by their titlebars and resize from any edge or corner. Normal positions/sizes, maximized state, and left/right snaps survive reload. Pointer movement previews locally and commits geometry once at the end of a gesture. Windows stay within the available work area above the taskbar; resizing the viewport brings them back into bounds. Switching to the mobile shell preserves desktop geometry.

Drag to a side edge to snap, or the top edge to maximize. Double-click a titlebar to maximize/restore. The titlebar layout button offers explicit snap/maximize/restore actions. Focus a titlebar and use arrow keys to move by 10 pixels; focus a resize edge/corner and use arrows to resize. **Reset window layout** in Start or the desktop context menu restores default geometry without closing apps or discarding drafts.

Start searches app names, project titles/descriptions/technology names, published and personal notes, folders, and unsaved drafts. Multiple search words must all match. Enter opens the first result. Opening projects selects their Explorer case study; notes and drafts use the existing durable Notepad sessions. Recent apps reflect actual focus history, and featured work opens real projects.

| Shortcut | Action |
| --- | --- |
| Ctrl+K / Cmd+K | Open portfolio search |
| Ctrl+Alt+D | Show/restore desktop |
| Ctrl+Alt+Left / Right | Snap focused window |
| Ctrl+Alt+M | Maximize/restore focused window |
| Ctrl+Alt+R | Restore normal size |
| Ctrl+Alt+W | Close focused window |

Shell shortcuts apply only to the unlocked desktop. Window shortcuts leave text inputs and dialogs alone. The taskbar's right edge shows/restores the windows it hid, preserving apps already minimized. Hover, focus, or right-click an open taskbar app for its title, current window status, switch, minimize, restore, snap, and close actions. Explorer context menus render at viewport level to avoid clipping inside moved windows, close on outside click/Escape/focus loss, and clear stale selection when changing directories.

Wallpaper and portfolio brightness controls work. Network/battery indicators use browser-provided status; unknown battery status is shown as unavailable. Device volume, Bluetooth, power, accessibility settings, and the unimplemented Settings app are visibly disabled. Notepad's word-wrap and encoding indicator controls work; native editing shortcuts remain available in its textarea. Desktop icons can be hidden from the context menu. Close and minimize animations complete before their windows leave the screen or become hidden.

See [Phase 4 implementation and browser verification](docs/os-experience.md).

## Accessibility and mobile

Menus support Enter/Space, arrow keys, Home/End, and Escape, with focus returned to their opener. Explorer items are keyboard controls: Space selects on desktop, Enter opens, and Shift+F10 opens file actions. Explicit action buttons also work on touch screens. Minimized windows are inert, and switching or closing apps moves focus to the active app or launcher control.

File naming, project editing, phone Recents, and browser tab dialogs use native modal dialogs with Tab/Shift+Tab wrapping and Escape dismissal. Controls have accessible names, form labels are associated with fields, and loading/search/save/error states announce feedback. A focused skip link opens the supplementary portfolio overview.

Quick Settings offers a saved **Reduce motion** preference and brightness recovery. System reduced motion is respected too; entry never requires swiping. Mobile Home shows portfolio search, Back returns through case studies/directories/browser history/repository paths, and Recents switches existing apps. Drafts, Notepad preferences, browser tabs, Explorer preferences/navigation, and repository paths remain in saved app sessions. The file clipboard survives app remounts in memory and resets on page reload.

The phone shell follows the visual viewport and reserves safe-area insets. Short app views scroll, touch controls have at least 44px targets, and touch text fields use 16px text. Desktop window geometry survives shell switches. See [Phase 5 changes, verification, and remaining device checks](docs/accessibility-mobile.md).

## Performance and polish

Apps load on demand rather than entering through the shared icon renderer. Responsive WebP variants replace the large light-wallpaper JPEG; the small dark JPEG keeps its EXIF orientation so the background stays upright. Legacy wallpaper paths in saved preferences still select the right theme. Decorative images use fixed dimensions. Wallpaper responses can be cached for one day, while résumé downloads revalidate to pick up revisions.

Components subscribe to the state they use, and each window observes its own geometry. Unchanged successful shell snapshots skip storage writes, including unrelated menu/network changes. Real draft edits still persist immediately; redundant app-session selections and unchanged settings do not write again.

Only the selected browser tab can host an iframe. Inactive tabs, minimized windows, locked workspaces, and hidden browser documents unload embedded pages and pause clocks or repository reads. URLs and navigation history remain saved; embedded websites reload on return, so their internal form and scroll state is not retained. Notepad drafts use the separate durable app session.

Dark/light themes share surface, text, border, link, and feedback colours, including portal menus and dialogs. App and route error boundaries provide recovery. The downloadable résumé preserves the supplied text; its source is `docs/resume-source.md`, and its renderer is `scripts/build-resume.py` (ReportLab required). Update the public profile separately in `src/lib/portfolio-profile.ts`.

See [Phase 6 implementation and measured verification](docs/performance-polish.md).

## Quality checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Lint has a zero-warning gate. The regression suite uses Node's test runner, TypeScript loading, and isolated database/storage/network mocks. It covers authorization, folder integrity, safe moves, quota/corrupt-storage failures, session restoration, focus/menu transitions, window bounds/resizing/restoration, portfolio search, shortcut mapping, URL routing, query deduplication, and invalidation races. It never connects to or changes your database.

GitHub Actions runs installation, lint, type checking, tests, and a production build on pushes and pull requests. CI needs no database/admin secrets and does not deploy. Action configuration follows the official [checkout](https://github.com/actions/checkout) and [setup-node](https://github.com/actions/setup-node) documentation.

Automated tests do not establish live database integration, atomic multi-document editorial transactions, screen-reader conformance, or external sites' embedding support. Physical phone/tablet and assistive-technology checks remain necessary alongside performance measurements. Project/document multi-write transactions remain later work. Authenticated demo workflows and measurable project impact have not been established by source/link inspection.
