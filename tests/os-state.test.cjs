const test = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./helpers/load-source.cjs');
function harness() {
    let options;
    const notes = [];
    const navigations = [];
    const external = [];
    const store = loadSource('src/store/useOSStore.ts', {
        mocks: {
            'zustand/middleware': { persist: (creator, config) => { options = config; return creator; }, createJSONStorage: getter => getter() },
            './useAppSessionsStore': { useAppSessionsStore: { getState: () => ({ openNote: note => notes.push(note), navigate: url => navigations.push(url) }) } },
        }, globals: { window: { location: { origin: 'https://portfolio.test' }, open: (...args) => external.push(args) } },
    }).useOSStore;
    return { store, options, notes, navigations, external };
}

test('fresh unlock leaves apps closed on desktop and mobile; existing sessions retain focus', () => {
    const fresh = harness();
    fresh.store.getState().unlock();
    assert.equal(fresh.store.getState().isLocked, false);
    assert.equal(fresh.store.getState().focusedAppId, null);
    assert.equal(fresh.store.getState().activeAppOrder.length, 0);
    assert.equal(fresh.store.getState().windows.portfolio.isOpen, false);
    const mobile = harness();
    mobile.store.getState().setMobileMode(true);
    mobile.store.getState().unlock();
    assert.equal(mobile.store.getState().focusedAppId, null);
    assert.equal(mobile.store.getState().activeAppOrder.length, 0);
    const returning = harness();
    returning.store.getState().openApp('notepad');
    returning.store.getState().unlock();
    assert.equal(returning.store.getState().focusedAppId, 'notepad');
    assert.equal(returning.store.getState().windows.portfolio.isOpen, false);
});
test('focus does not reorder launches; minimizing/closing hands focus to another visible app', () => {
    const { store } = harness();
    store.getState().openApp('explorer'); store.getState().openApp('notepad'); store.getState().focusApp('explorer');
    assert.deepEqual(Array.from(store.getState().activeAppOrder), ['explorer', 'notepad']);
    assert.equal(store.getState().focusedAppId, 'explorer');
    const state = store.getState();
    store.getState().focusApp('explorer');
    assert.equal(store.getState(), state);
    store.getState().minimizeApp('explorer');
    assert.equal(store.getState().focusedAppId, 'notepad');
    store.getState().closeApp('notepad');
    assert.equal(store.getState().focusedAppId, null);
    store.getState().focusApp('explorer');
    assert.equal(store.getState().windows.explorer.isMinimized, false);
    store.getState().focusApp('notepad');
    assert.equal(store.getState().windows.notepad.isOpen, false);
});
test('explicit menus are mutually exclusive and app launch/lock closes them without reopening', () => {
    const { store } = harness();
    store.getState().setStartMenuOpen(true); store.getState().setActionCenterOpen(true);
    assert.equal(store.getState().isStartOpen, false);
    store.getState().openApp('notepad'); store.getState().setStartMenuOpen(false);
    assert.equal(store.getState().isActionCenterOpen, false);
    assert.equal(store.getState().isStartOpen, false);
    store.getState().setStartMenuOpen(true); store.getState().lock();
    assert.equal(store.getState().isStartOpen, false);
});
test('legacy restoration discards unsupported apps and repairs invalid focus', () => {
    const { store, options } = harness();
    const restored = options.merge({ windows: { notepad: { isOpen: true }, terminal: { isOpen: true } }, activeAppOrder: ['terminal', 'notepad'], focusedAppId: 'terminal' }, store.getState());
    assert.deepEqual(Array.from(restored.activeAppOrder), ['notepad']);
    assert.equal(restored.focusedAppId, 'notepad');
    assert.equal(restored.windows.terminal, undefined);
});
test('every external launch uses the mobile fallback; same origin uses embedded navigation', () => {
    const h = harness(); h.store.getState().setMobileMode(true);
    assert.equal(h.store.getState().launchUrl('https://portfolio.test.evil.example/demo'), 'external');
    assert.equal(h.external[0][0], 'https://portfolio.test.evil.example/demo');
    assert.equal(h.navigations.length, 0);
    assert.equal(h.store.getState().launchUrl('/start'), 'embedded');
    assert.equal(h.navigations[0], '/start');
    assert.throws(() => h.store.getState().launchUrl('javascript:alert(1)'), /Only HTTP/);
});
test('closing Notepad preserves session ownership and dispatching a note uses the session service', () => {
    const h = harness();
    h.store.getState().openNoteInNotepad({ id: null, title: 'Draft', content: 'Keep' });
    h.store.getState().closeApp('notepad');
    assert.equal(h.notes.length, 1);
    assert.equal(h.notes[0].content, 'Keep');
    assert.equal(h.store.getState().windows.notepad.isOpen, false);
});

test('shell persistence failures do not throw from OS actions or interrupt in-memory editors', () => {
    const { shellStorage } = loadSource('src/lib/shell-storage.ts');
    const storage = shellStorage(() => { throw new Error('Storage unavailable'); });
    assert.equal(storage.getItem('portfolio-os-v2'), null);
    assert.doesNotThrow(() => storage.setItem('portfolio-os-v2', '{}'));
    assert.doesNotThrow(() => storage.removeItem('portfolio-os-v2'));
});

test('snap and maximize restore the resized normal geometry across persistence', () => {
    const { store, options } = harness();
    store.getState().openApp('notepad');
    store.getState().setWindowGeometry('notepad', { x: 100, y: 60, width: 500, height: 400 });
    store.getState().snapApp('notepad', 'right');
    const restored = options.merge(options.partialize(store.getState()), store.getState());
    assert.equal(restored.windows.notepad.snap, 'right');
    store.setState(restored);
    store.getState().maximizeApp('notepad');
    assert.equal(store.getState().windows.notepad.snap, null);
    assert.equal(store.getState().windows.notepad.isMaximized, true);
    store.getState().restoreApp('notepad');
    assert.equal(store.getState().windows.notepad.size.width, 500);
    assert.equal(store.getState().windows.notepad.position.x, 100);
});

test('viewport shrink keeps windows reachable; phone switches preserve desktop geometry', () => {
    const { store } = harness();
    store.getState().openApp('explorer');
    store.getState().setWindowGeometry('explorer', { x: 300, y: 150, width: 800, height: 500 });
    store.getState().setViewport({ width: 390, height: 844 });
    assert.equal(store.getState().windows.explorer.size.width, 800);
    assert.equal(store.getState().windows.explorer.position.x, 300);
    store.getState().setViewport({ width: 800, height: 500 });
    const win = store.getState().windows.explorer;
    assert.equal(win.position.x, 0);
    assert.equal(win.position.y, 0);
    assert.equal(win.size.height, 452);
});

test('desktop toggle restores only windows it hid, and layout reset keeps apps and sessions', () => {
    const { store, notes } = harness();
    store.getState().openNoteInNotepad({ id: null, title: 'Keep', content: 'Unsaved work' });
    store.getState().openApp('explorer');
    store.getState().minimizeApp('notepad');
    store.getState().openApp('portfolio');
    store.getState().toggleDesktop();
    assert.equal(store.getState().focusedAppId, null);
    assert.equal(store.getState().windows.explorer.isMinimized, true);
    store.getState().toggleDesktop();
    assert.equal(store.getState().focusedAppId, 'portfolio');
    assert.equal(store.getState().windows.explorer.isMinimized, false);
    assert.equal(store.getState().windows.notepad.isMinimized, true);
    store.getState().snapApp('portfolio', 'left');
    store.getState().resetLayout();
    assert.equal(store.getState().windows.portfolio.snap, null);
    assert.equal(store.getState().windows.portfolio.isOpen, true);
    assert.equal(store.getState().windows.notepad.isMinimized, true);
    assert.equal(notes[0].content, 'Unsaved work');
});

test('new shell preferences restore and unsupported/closed/mobile windows cannot snap or maximize', () => {
    const { store, options } = harness();
    store.getState().toggleDesktopIcons();
    assert.equal(options.merge(options.partialize(store.getState()), store.getState()).desktopIconsVisible, false);
    store.getState().maximizeApp('notepad');
    assert.equal(store.getState().windows.notepad.isMaximized, false);
    store.getState().snapApp('notepad', 'left');
    assert.equal(store.getState().windows.notepad.snap, null);
    store.getState().openApp('notepad'); store.getState().setMobileMode(true);
    store.getState().snapApp('notepad', 'left'); store.getState().maximizeApp('notepad');
    assert.equal(store.getState().windows.notepad.snap, null);
    assert.equal(store.getState().windows.notepad.isMaximized, false);
    assert.doesNotThrow(() => store.getState().maximizeApp('terminal'));
});

test('reduced motion persists and resetting brightness preserves window state', () => {
    const { store, options } = harness();
    store.getState().openApp('notepad');
    store.getState().setSystemBrightness(20);
    store.getState().setReduceMotion(true);
    const restored = options.merge(options.partialize(store.getState()), store.getState());
    assert.equal(restored.reduceMotion, true);
    assert.equal(options.merge({}, store.getState()).reduceMotion, false);
    store.getState().resetDisplay();
    assert.equal(store.getState().systemBrightness, 100);
    assert.equal(store.getState().windows.notepad.isOpen, true);
    assert.equal(store.getState().focusedAppId, 'notepad');
});
