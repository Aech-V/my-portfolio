const test = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./helpers/load-source.cjs');
const geometry = loadSource('src/lib/window-geometry.ts');
const search = loadSource('src/lib/portfolio-search.ts').searchPortfolio;
const command = loadSource('src/lib/shell-shortcuts.ts').shellCommand;
const plain = value => JSON.parse(JSON.stringify(value));

test('window bounds retain the titlebar and exclude the taskbar even in short viewports', () => {
    assert.deepEqual(plain(geometry.boundWindow({ x: 900, y: -20, width: 1400, height: 900 }, { width: 800, height: 500 })), { x: 0, y: 0, width: 800, height: 452 });
    assert.deepEqual(plain(geometry.boundWindow({ x: NaN, y: Infinity, width: -1, height: 0 }, { width: 800, height: 500 })), { x: 0, y: 0, width: 360, height: 240 });
    const small = geometry.boundWindow({ x: 50, y: 50, width: 600, height: 400 }, { width: 320, height: 200 });
    assert.deepEqual(plain(small), { x: 0, y: 0, width: 320, height: 152 });
});

test('edge/corner resizing preserves opposite edges and respects minimum size and work area', () => {
    const rect = { x: 100, y: 100, width: 500, height: 350 };
    const viewport = { width: 900, height: 650 };
    const northwest = geometry.resizeWindow(rect, 'nw', { x: -200, y: -200 }, viewport);
    assert.deepEqual(plain(northwest), { x: 0, y: 0, width: 600, height: 450 });
    const shrink = geometry.resizeWindow(rect, 'nw', { x: 400, y: 400 }, viewport);
    assert.equal(shrink.x + shrink.width, 600);
    assert.equal(shrink.y + shrink.height, 450);
    assert.equal(shrink.width, 360);
    assert.equal(shrink.height, 240);
    assert.deepEqual(plain(geometry.resizeWindow(rect, 'se', { x: 1000, y: 1000 }, viewport)), { x: 100, y: 100, width: 800, height: 502 });
});

test('snap halves fill odd-width work areas without gaps or covering the taskbar', () => {
    const viewport = { width: 1001, height: 700 };
    const left = geometry.snapRect('left', viewport);
    const right = geometry.snapRect('right', viewport);
    assert.equal(left.width, right.x);
    assert.equal(left.width + right.width, 1001);
    assert.equal(left.height, 652);
    assert.equal(right.height, 652);
});

test('portfolio search matches technology and body text, requires every token, and ranks title matches', () => {
    const data = { projects: [
        { _id: 'first', name: 'Messaging', description: 'Realtime rooms', techStack: ['React', 'Socket.IO'] },
        { _id: 'title', name: 'React Notes', description: 'Editor' },
    ], notes: [{ _id: 'published', title: 'Architecture', content: 'React server decisions' }], folders: [], drafts: [] };
    assert.deepEqual(Array.from(search(' react ', data), row => row.id), ['title', 'published', 'first']);
    assert.deepEqual(Array.from(search('react socket', data), row => row.id), ['first']);
    assert.equal(search('react missing', data).length, 0);
    assert.equal(search('  ', data).length, 0);
    assert.equal(data.projects[0]._id, 'first');
});

test('search includes personal folders and unsaved drafts without including clean drafts', () => {
    const data = { projects: [], notes: [{ _id: 'local-note', title: 'Research', content: 'Offline planning' }], folders: [{ _id: 'local-folder', name: 'Research folder' }], drafts: [
        { key: 'dirty', title: 'Research draft', content: 'Unfinished', dirty: true },
        { key: 'clean', title: 'Research clean', content: '', dirty: false },
    ] };
    const results = search('research', data);
    assert.deepEqual(Array.from(results, row => row.kind).sort(), ['draft', 'folder', 'note']);
    assert.equal(results.find(row => row.id === 'local-note').detail, 'Personal note · this device');
    assert.equal(results.find(row => row.id === 'dirty').detail, 'Unsaved draft · this device');
    assert.equal(search('portfolio', { projects: [], notes: [], folders: [], drafts: [] })[0].kind, 'app');
});

test('shell shortcuts avoid browser save/close commands and composition/modifier collisions', () => {
    const event = { key: 'k', ctrlKey: true, altKey: false, metaKey: false, shiftKey: false };
    assert.equal(command(event), 'search');
    assert.equal(command({ ...event, ctrlKey: false, metaKey: true }), 'search');
    assert.equal(command({ ...event, key: 'ArrowRight', altKey: true }), 'right');
    assert.equal(command({ ...event, key: 'D', altKey: true }), 'desktop');
    for (const changes of [{ key: 's' }, { key: 'w' }, { isComposing: true }, { shiftKey: true }, { altKey: true }, { key: 'D', altKey: true, metaKey: true }]) assert.equal(command({ ...event, ...changes }), null);
});

test('shell shortcuts stay scoped to the unlocked desktop and leave editors and dialogs alone', () => {
    let handler;
    let cleanup;
    const calls = [];
    const state = { isLocked: false, isMobile: false, focusedAppId: 'explorer',
        setStartMenuOpen: value => calls.push(['search', value]), snapApp: (...args) => calls.push(['snap', ...args]) };
    const hook = loadSource('src/hooks/useShellShortcuts.ts', { mocks: {
        react: { useEffect: effect => { cleanup = effect(); } },
        '@/store/useOSStore': { useOSStore: { getState: () => state } },
    }, globals: { document: { addEventListener: (_name, fn) => { handler = fn; }, removeEventListener: (_name, fn) => assert.equal(fn, handler) } } });
    hook.useShellShortcuts();
    let prevented = 0;
    const event = { key: 'ArrowLeft', ctrlKey: true, altKey: true, shiftKey: false, metaKey: false, defaultPrevented: false, target: { closest: () => null }, preventDefault: () => { prevented++; } };
    handler(event);
    assert.deepEqual(calls, [['snap', 'explorer', 'left']]);
    for (const flag of ['isLocked', 'isMobile']) { state[flag] = true; handler(event); state[flag] = false; }
    handler({ ...event, defaultPrevented: true });
    const editable = { closest: selector => selector.includes('input') ? {} : null };
    handler({ ...event, target: editable });
    handler({ ...event, key: 'k', altKey: false, target: editable });
    handler({ ...event, key: 'k', altKey: false, target: { closest: () => ({}) } });
    handler({ ...event, key: 'k', altKey: false, target: { closest: selector => selector.startsWith('dialog,') ? {} : null } });
    assert.deepEqual(calls, [['snap', 'explorer', 'left'], ['search', true]]);
    assert.equal(prevented, 2);
    cleanup();
});
