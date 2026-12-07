# Phase 4 — OS experience

Implemented window work-area bounds, eight resize handles, pointer capture, keyboard move/resize, left/right snaps, maximize/restore, persisted geometry, and non-destructive layout reset. Desktop and mobile retain separate presentation while sharing durable app sessions. Show/restore desktop tracks only windows it hid. Close animations use AnimatePresence; minimized windows become hidden after their animation completes.

Start now searches apps, curated/database projects and their technology names, published/personal notes, folders, and dirty drafts. Search results dispatch to existing Explorer/Notepad sessions. Recent apps use actual focus history and show open/minimized status. Taskbar app actions expose switch, minimize, restore, snap, and close.

Explorer selection clears on blank space and directory changes. Its context menu uses a viewport-level portal and closes on outside click, Escape, minimize, lock, or focus loss. Narrow Explorer windows hide the sidebar and shorten their toolbar labels using container queries. Start/tray triggers use the existing mutually exclusive menu actions.

Unavailable device controls, browser bookmarks, and unimplemented settings are disabled and explained. Notepad word wrap and encoding visibility work. The browser address icon is a neutral globe rather than an unverified security claim. Desktop context actions search, show/hide icons, reset layout, and change wallpaper.

## Verification on 7 October 2026

- Zero-warning ESLint, TypeScript, 88 Node regression tests, and the production Next.js build pass.
- In-app browser QA at 1280×720 verified project technology search, published documentation results, unsaved-draft search, closing/reopening a dirty draft, taskbar restoration, desktop show/restore, and layout reset without clearing app sessions.
- Actual pointer drag moved Explorer from (110,50) to (270,130); a corner drag resized it from 810×500 to 860×520. Snap persisted through reload, and Restore returned to that normal geometry.
- The Ctrl+Alt+Left titlebar shortcut snapped Explorer to (0,0), 640×672, leaving the taskbar available. A modifier-handling conflict found during QA was fixed and checked again. Minimizing Explorer transferred focus to the visible Notepad window.
- Explorer's file context menu was observed directly under BODY with an in-viewport rectangle despite the moved window. Escape dismissed it. Clicking blank workspace cleared the selected project's highlight.
- At 800×600, Explorer snapped to 400×552 with its sidebar hidden and usable toolbar/directory controls. At 390×844, the phone shell fit the viewport and preserved the existing dirty draft. Returning to desktop retained snapped layout. Viewport overrides were reset after QA.
- SQI College course completion appeared under Experience; LinkedIn was absent from contact links.
- Browser logs contained no warnings/errors in this check. Published database requests were read-only; no editorial writes were performed.

This verifies these representative flows, not full screen-reader conformance or every device/browser combination. Comprehensive accessibility/mobile refinement remains Phase 5, and measured performance/animation polish remains Phase 6. Taskbar actions show window status rather than live thumbnails. Device power, Bluetooth, volume, and OS settings cannot be controlled by this portfolio.
