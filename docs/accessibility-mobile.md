# Phase 5 — Accessibility & Mobile

## Implemented

- Shared controlled menus: named menu buttons, enabled-item arrow navigation, Home/End, letter navigation, Escape, Tab exit, viewport positioning, and opener focus restoration. File actions are available by keyboard and explicit touch buttons.
- Native modal dialogs for file names, project editing, mobile browser tabs, and Recents. The background is inert while modal; Tab and Shift+Tab explicitly wrap, Escape dismisses, and the opener regains focus when available. Shell/editor shortcuts do not act through dialogs.
- App focus routing on unlock, app activation, close/minimize, and responsive shell changes. Minimized windows use `inert`. Explorer case-study/directory navigation moves focus into the newly displayed view.
- Associated admin form labels and named icon controls; search counts, loading states, save/storage feedback, and errors use live status or alert roles. Keyboard focus has a visible outline. Portfolio prose can be selected.
- A skip link to `/portfolio`, an explicit keyboard/touch unlock button, and both system and saved reduced-motion preferences. Manual reduction also stops CSS transitions/animations. Brightness can be reset without resetting windows or drafts.
- Mobile portfolio search shares desktop result dispatch. Back navigates the current app before returning Home; Home minimizes apps; Recents switches or closes actual open apps. Browser Back uses the app-owned history, not cross-origin iframe history.
- Notepad word-wrap/encoding preferences now survive remount/reload with backward-compatible session restoration. Drafts, browser tabs, Explorer view/sort/path, and repository paths retain their existing durability. Copy/cut clipboard state survives mobile app unmounts in memory; it intentionally resets on reload.
- Visual-viewport sizing, safe-area padding, scrollable short views/dialogs, responsive project cards and repository headers, mobile file search/sort/view/paste controls, 44px touch targets, and 16px touch text fields.

Menu and dialog behavior follows the relevant interaction guidance in the W3C [Menu Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) and [Modal Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Verification

On 7 October 2026, zero-warning ESLint, TypeScript, all 97 Node tests, and the production build passed. The build used the supported Webpack option after Turbopack's local generated cache reported a disk-space error. Visitor browser checks were repeated against the production preview.

The Node regression suite covers menu endpoints/wrapping, mobile Back priority, shared search dispatch, detached/inert focus restoration, dialog wrapping with disabled/hidden controls, Notepad preference migration and preservation, clipboard ownership, and reduced-motion persistence/brightness recovery. Existing authorization, storage, content, session, geometry, and shortcut tests remain in place.

An isolated headless Microsoft Edge profile was used for browser verification; existing browser profiles, local drafts, and published database records were not changed. The app's browser tool could not initialize, so the bundled Playwright runtime drove the local preview instead.

| Browser check | Result |
| --- | --- |
| Keyboard unlock; app focus; Ctrl+K search into a case study | Passed |
| Space selection, Enter opening, Shift+F10 actions, arrow/end navigation, Escape restoration | Passed |
| Minimize makes hidden app inert and focuses a visible app | Passed |
| File-name, Recents, and mobile tab dialog Tab containment; Escape/opener restoration | Passed |
| Dialogs block shell shortcuts | Passed |
| Saved motion preference, system motion preference, brightness recovery | Passed |
| Mobile project search, case-study and parent-directory Back, sort/view controls | Passed |
| Draft and word-wrap survival across Home, app remount, reload, landscape, and tablet layouts | Passed |
| Browser tab creation, app history Back, narrow address controls | Passed |
| 320px repository header, keyboard code preview, nested/root Back and Home/remount (intercepted GitHub fixtures) | Passed |
| 320×568 and 390×844 phone layouts; 390×400 short viewport; 844×390 landscape; 800×600 tablet | Passed |
| Touch-emulated file actions, short editor/dialog scrolling, 44px phone controls, 16px editor text | Passed |
| Uncaught browser errors during tested visitor flows | None |

The short viewport is a layout proxy for an open keyboard; it does not reproduce a physical mobile keyboard. Accessibility-tree snapshots were inspected for the visitor controls and content. Admin field associations and modal integration were checked in source; no authenticated editorial write was performed.

## Checks that still require real devices

This is not a WCAG conformance claim. NVDA/JAWS/VoiceOver/TalkBack output and navigation, physical iOS/Android keyboards, notches and nonzero safe-area insets, zoom/text scaling, device orientation behavior, and touch use on real tablets are unverified. Browser emulation does not establish these outcomes. Test the lock screen, search, each app, menu dismissal, modal focus, retained drafts, and contact/project links with those devices before a public accessibility claim.

Cross-origin embeds can have their own inaccessible controls or restrictive framing policies; the external-open alternative remains available. Local state still depends on browser storage, with existing failure feedback and preservation safeguards.
