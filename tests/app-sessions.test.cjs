const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { loadSource } = require('./helpers/load-source.cjs');
function harness(saved = null, failWrites = false) {
    let persisted = saved;
    let writes = 0;
    const globals = { crypto: { randomUUID }, window: { localStorage: {
        getItem: () => persisted, setItem: (key, value) => { writes++; if (failWrites) throw new Error('Quota'); persisted = value; },
    } } };
    const store = loadSource('src/store/useAppSessionsStore.ts', { globals }).useAppSessionsStore;
    store.getState().hydrate();
    return { store, persisted: () => persisted, writes: () => writes };
}

test('unchanged selections, editor content and explorer preferences avoid storage writes', () => {
    const h = harness(); const actions = h.store.getState();
    actions.editDraft('initial', 'draft');
    const writes = h.writes();
    actions.editDraft('initial', 'draft'); actions.editDraft('missing', 'ignored');
    actions.selectDraft('initial'); actions.selectTab('initial');
    actions.updateExplorer({ search: '', view: 'grid' }); actions.setNotepadOptions({ wordWrap: true });
    assert.equal(h.writes(), writes);
    actions.editDraft('initial', 'changed'); assert.equal(h.writes(), writes + 1);
    assert.equal(harness(h.persisted()).store.getState().drafts[0].content, 'changed');
});
test('dirty drafts survive document switches and a fresh session without overwriting published content', () => {
    const h = harness();
    h.store.getState().openNote({ id: 'published', title: 'Guide', content: 'Published' });
    const key = h.store.getState().selectedDraft;
    h.store.getState().editDraft(key, 'Unfinished edits');
    h.store.getState().openNote({ id: null, title: 'Untitled', content: '' });
    h.store.getState().openNote({ id: 'published', title: 'Guide', content: 'Published' });
    assert.equal(h.store.getState().selectedDraft, key);
    assert.equal(h.store.getState().drafts.find(d => d.key === key).content, 'Unfinished edits');
    const restored = harness(h.persisted()).store.getState();
    assert.equal(restored.drafts.find(d => d.key === key).dirty, true);
    assert.equal(restored.drafts.find(d => d.key === key).content, 'Unfinished edits');
});
test('saving a personal copy keeps concurrent edits dirty and preserves other drafts', () => {
    const h = harness();
    const key = h.store.getState().selectedDraft;
    h.store.getState().editDraft(key, 'Newer text');
    h.store.getState().markSaved(key, 'local-saved', 'Saved copy', 'Older text');
    assert.equal(h.store.getState().drafts[0].content, 'Newer text');
    assert.equal(h.store.getState().drafts[0].dirty, true);
    h.store.getState().openNote({ id: null, title: 'Untitled', content: '' });
    assert.equal(h.store.getState().drafts.length, 2);
});
test('browser tabs, independent histories, forward truncation and active selection survive reload', () => {
    const h = harness();
    h.store.getState().navigate('https://example.com/one');
    h.store.getState().navigate('https://example.com/two');
    h.store.getState().travel(-1);
    h.store.getState().navigate('https://example.com/three');
    assert.equal(h.store.getState().tabs[0].history.includes('https://example.com/two'), false);
    h.store.getState().addTab();
    const active = h.store.getState().activeTabId;
    h.store.getState().navigate('/admin');
    const restored = harness(h.persisted()).store.getState();
    assert.equal(restored.tabs.length, 2);
    assert.equal(restored.activeTabId, active);
    assert.equal(restored.tabs[0].url, 'https://example.com/three');
    assert.equal(restored.tabs[1].url, '/admin');
    h.store.getState().closeTab(active);
    assert.equal(h.store.getState().activeTabId, 'initial');
    h.store.getState().closeTab('initial');
    assert.equal(h.store.getState().tabs[0].url, '/start');
});
test('Explorer navigation and repository paths restore independently of mounted apps', () => {
    const h = harness();
    h.store.getState().updateExplorer({ directory: 'local-folder', search: 'Query', view: 'list' });
    h.store.getState().setRepositoryPath('owner/repo', 'src/index.ts');
    const restored = harness(h.persisted()).store.getState();
    assert.equal(restored.explorer.directory, 'local-folder');
    assert.equal(restored.explorer.search, 'Query');
    assert.equal(restored.repositoryPaths['owner/repo'], 'src/index.ts');
});
test('quota failure keeps the draft in memory and reports durability failure', () => {
    const h = harness(null, true);
    h.store.getState().editDraft('initial', 'Do not lose this');
    assert.equal(h.store.getState().drafts[0].content, 'Do not lose this');
    assert.match(h.store.getState().storageError, /kept in memory/);
    assert.equal(h.persisted(), null);
});
test('corrupted and unsupported session storage is preserved while allowing in-memory drafts', () => {
    for (const saved of ['{broken', JSON.stringify({ version: 9, data: {} })]) {
        const h = harness(saved);
        h.store.getState().editDraft('initial', 'Recoverable draft');
        assert.equal(h.persisted(), saved);
        assert.equal(h.store.getState().drafts[0].content, 'Recoverable draft');
        assert.match(h.store.getState().storageError, /preserved/);
    }
});

test('invalid persisted browser addresses cannot crash app restoration', () => {
    const h = harness();
    h.store.getState().navigate('/admin');
    const saved = JSON.parse(h.persisted());
    saved.data.tabs[0].url = 'search words';
    saved.data.tabs[0].history[1] = 'search words';
    const malformed = JSON.stringify(saved);
    const restored = harness(malformed);
    assert.match(restored.store.getState().storageError, /preserved/);
    assert.equal(restored.store.getState().tabs[0].url, '/start');
    assert.equal(restored.persisted(), malformed);
});

test('Notepad preferences survive remount and reload without changing the dirty draft', () => {
    const h = harness();
    h.store.getState().editDraft('initial', 'Keep this draft');
    h.store.getState().setNotepadOptions({ wordWrap: false, showEncoding: false });
    const restored = harness(h.persisted()).store.getState();
    assert.equal(restored.notepadOptions.wordWrap, false);
    assert.equal(restored.notepadOptions.showEncoding, false);
    assert.equal(restored.drafts[0].content, 'Keep this draft');
    assert.equal(restored.drafts[0].dirty, true);
});

test('older sessions gain default Notepad preferences; malformed preferences preserve storage', () => {
    const h = harness();
    h.store.getState().editDraft('initial', 'Legacy draft');
    const old = JSON.parse(h.persisted());
    delete old.data.notepadOptions;
    const restored = harness(JSON.stringify(old)).store.getState();
    assert.equal(restored.notepadOptions.wordWrap, true);
    assert.equal(restored.drafts[0].content, 'Legacy draft');
    for (const value of [{ wordWrap: 'true', showEncoding: true }, false, null, 'true']) {
        old.data.notepadOptions = value;
        const malformed = JSON.stringify(old);
        const invalid = harness(malformed);
        assert.match(invalid.store.getState().storageError, /preserved/);
        assert.equal(invalid.persisted(), malformed);
    }
});

test('file clipboard belongs to the session while persisted drafts stay independent', () => {
    const h = harness();
    const clipboard = { action: 'copy', type: 'note', item: { _id: 'local-note', title: 'Note', content: 'Copy', parentId: 'documents' } };
    h.store.getState().setClipboard(clipboard);
    h.store.getState().updateExplorer({ directory: 'documents' });
    assert.equal(h.store.getState().clipboard, clipboard);
    assert.equal(Object.hasOwn(JSON.parse(h.persisted()).data, 'clipboard'), false);
    assert.equal(harness(h.persisted()).store.getState().clipboard, null);
});
