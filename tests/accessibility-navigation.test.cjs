const test = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./helpers/load-source.cjs');
const { menuIndex } = loadSource('src/lib/menu-navigation.ts');
const { mobileBackAction } = loadSource('src/lib/mobile-navigation.ts');
const { openSearchResult } = loadSource('src/lib/search-navigation.ts');

test('menu keys wrap enabled items, support endpoints, and tolerate an empty menu', () => {
    assert.equal(menuIndex('ArrowDown', 2, 3), 0);
    assert.equal(menuIndex('ArrowUp', 0, 3), 2);
    assert.equal(menuIndex('ArrowDown', -1, 3), 0);
    assert.equal(menuIndex('Home', 2, 3), 0);
    assert.equal(menuIndex('End', 0, 3), 2);
    assert.equal(menuIndex('ArrowDown', -1, 0), null);
    assert.equal(menuIndex('Tab', 0, 3), null);
});

test('phone Back prioritizes the current view and falls back to Home at app roots', () => {
    const state = { app: 'explorer', projectId: 'project', directory: 'folder', browserIndex: 2, repositoryPath: 'src/index.ts' };
    assert.equal(mobileBackAction(state), 'project');
    assert.equal(mobileBackAction({ ...state, projectId: null }), 'directory');
    assert.equal(mobileBackAction({ ...state, projectId: null, directory: 'all' }), 'home');
    assert.equal(mobileBackAction({ ...state, app: 'browser' }), 'browser');
    assert.equal(mobileBackAction({ ...state, app: 'browser', browserIndex: 0 }), 'home');
    assert.equal(mobileBackAction({ ...state, app: 'githubViewer' }), 'repository');
    assert.equal(mobileBackAction({ ...state, app: 'githubViewer', repositoryPath: '' }), 'home');
    assert.equal(mobileBackAction({ ...state, app: null }), 'home');
});

test('shared search opens the selected project context and existing dirty draft in order', () => {
    const calls = [];
    const actions = Object.fromEntries(['openApp', 'openNote', 'updateExplorer', 'selectDraft'].map(name => [name, value => calls.push([name, JSON.parse(JSON.stringify(value))])]));
    openSearchResult({ kind: 'project', id: 'synced', project: { category: 'root' } }, actions);
    assert.deepEqual(calls, [['updateExplorer', { directory: 'all', projectId: 'synced', search: '' }], ['openApp', 'explorer']]);
    calls.length = 0;
    openSearchResult({ kind: 'draft', id: 'dirty-draft' }, actions);
    assert.deepEqual(calls, [['selectDraft', 'dirty-draft'], ['openApp', 'notepad']]);
    calls.length = 0;
    openSearchResult({ kind: 'note', id: 'note', note: { title: 'Guide', content: 'Existing content' } }, actions);
    assert.deepEqual(calls, [['openNote', { id: 'note', title: 'Guide', content: 'Existing content' }]]);
});

test('focus restoration avoids detached and inert openers and keeps focus already in the app', () => {
    const focused = [];
    const entry = { focus: () => focused.push('entry') };
    const region = { querySelector: () => entry, contains: node => node === 'inside' };
    const document = { activeElement: 'inside', querySelector: selector => selector.includes('data-app-region') || selector.includes('data-active-window') ? region : null };
    const { restoreFocus, focusAppEntry } = loadSource('src/lib/focus.ts', { globals: { document } });
    focusAppEntry('notepad');
    assert.equal(focused.length, 0);
    document.activeElement = 'outside';
    focusAppEntry('notepad');
    restoreFocus({ isConnected: false });
    restoreFocus({ isConnected: true, closest: () => true });
    assert.deepEqual(focused, ['entry', 'entry', 'entry']);
    restoreFocus({ isConnected: true, closest: () => null, focus: () => focused.push('opener') });
    assert.equal(focused.at(-1), 'opener');
});

test('dialog Tab wraps in both directions and skips hidden or disabled controls', () => {
    const focused = [];
    const control = (id, disabled = false, hidden = false) => ({ tabIndex: 0, matches: () => disabled, closest: () => null, getClientRects: () => hidden ? [] : [{}], focus: () => focused.push(id) });
    const first = control('first'); const last = control('last');
    const document = { activeElement: last };
    const { containDialogTab } = loadSource('src/lib/dialog-focus.ts', { globals: { document } });
    const dialog = { querySelectorAll: () => [first, control('disabled', true), control('hidden', false, true), last] };
    let prevented = 0;
    const event = { key: 'Tab', currentTarget: dialog, preventDefault: () => prevented++ };
    containDialogTab(event);
    assert.deepEqual(focused, ['first']);
    document.activeElement = first;
    containDialogTab({ ...event, shiftKey: true });
    assert.deepEqual(focused, ['first', 'last']);
    containDialogTab(event);
    containDialogTab({ ...event, key: 'Escape' });
    assert.equal(prevented, 2);
});
