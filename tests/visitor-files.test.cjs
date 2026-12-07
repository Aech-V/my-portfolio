const test = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./helpers/load-source.cjs');
function storeHarness({ failWrites = false, saved = null } = {}) {
    let persisted = saved;
    const storage = {
        getItem: () => persisted,
        setItem: (key, value) => { if (failWrites) throw new Error('Storage quota exceeded'); persisted = value; },
    };
    const { useVisitorFilesStore: store } = loadSource('src/store/useVisitorFilesStore.ts', { globals: { window: { localStorage: storage } } });
    return { store, persisted: () => persisted };
}
const folder = { _id: 'local-folder', name: 'Personal', parentId: 'root', isSystem: false };
const note = { _id: 'local-note', title: 'Draft', content: 'Keep this text', parentId: 'documents', updatedAt: '2026-10-07' };

test('personal note move preserves ID and content and persists destination', () => {
    const h = storeHarness();
    h.store.getState().saveFolder(folder);
    h.store.getState().saveNote(note);
    h.store.getState().saveNote({ ...note, parentId: folder._id });
    assert.equal(h.store.getState().notes.length, 1);
    const saved = JSON.parse(h.persisted()).notes[0];
    assert.equal(saved._id, note._id);
    assert.equal(saved.content, note.content);
    assert.equal(saved.parentId, folder._id);
});
test('invalid destination leaves original memory and persisted data unchanged', () => {
    const h = storeHarness();
    h.store.getState().saveNote(note);
    const previous = h.persisted();
    assert.throws(() => h.store.getState().saveNote({ ...note, parentId: 'local-missing' }), /Choose Documents/);
    assert.equal(h.persisted(), previous);
    assert.equal(h.store.getState().notes[0].parentId, 'documents');
});
test('failed storage write preserves existing note and does not report a move', () => {
    const original = JSON.stringify({ notes: [note], folders: [folder] });
    const h = storeHarness({ failWrites: true, saved: original });
    h.store.getState().hydrate();
    assert.throws(() => h.store.getState().saveNote({ ...note, parentId: folder._id }), /quota/);
    assert.equal(h.persisted(), original);
    assert.equal(h.store.getState().notes[0].parentId, 'documents');
});
test('storage failures preserve deletions and new files in memory consistently', () => {
    const h = storeHarness({ failWrites: true, saved: JSON.stringify({ notes: [note], folders: [] }) });
    h.store.getState().hydrate();
    assert.throws(() => h.store.getState().removeFile(note._id), /quota/);
    assert.equal(h.store.getState().notes.length, 1);
    assert.throws(() => h.store.getState().saveFolder(folder), /quota/);
    assert.equal(h.store.getState().folders.length, 0);
});
test('published IDs cannot be changed or deleted through the personal store', () => {
    const h = storeHarness();
    assert.throws(() => h.store.getState().saveNote({ ...note, _id: 'a'.repeat(24) }), /Published/);
    assert.throws(() => h.store.getState().saveFolder({ ...folder, _id: 'a'.repeat(24) }), /Published/);
    assert.throws(() => h.store.getState().removeFile('a'.repeat(24)), /Published/);
});
test('personal folder move rejects self and descendant while preserving children', () => {
    const h = storeHarness();
    h.store.getState().saveFolder(folder);
    const child = { ...folder, _id: 'local-child', parentId: folder._id };
    h.store.getState().saveFolder(child);
    for (const parentId of [folder._id, child._id]) {
        assert.throws(() => h.store.getState().saveFolder({ ...folder, parentId }), /descendants/);
    }
    assert.equal(h.store.getState().folders.find(item => item._id === folder._id).parentId, 'root');
    h.store.getState().saveFolder({ ...folder, parentId: 'documents' });
    assert.equal(h.store.getState().folders.find(item => item._id === child._id).parentId, folder._id);
});
test('nonempty personal folders reject deletion, empty folders allow it', () => {
    const h = storeHarness();
    h.store.getState().saveFolder(folder);
    h.store.getState().saveNote({ ...note, parentId: folder._id });
    assert.throws(() => h.store.getState().removeFile(folder._id), /not empty/);
    h.store.getState().removeFile(note._id);
    h.store.getState().removeFile(folder._id);
    assert.equal(h.store.getState().folders.length, 0);
});
test('personal files restore on a fresh visit and corrupt storage is not overwritten', () => {
    const h = storeHarness();
    h.store.getState().saveFolder(folder);
    h.store.getState().saveNote(note);
    const restored = storeHarness({ saved: h.persisted() });
    restored.store.getState().hydrate();
    assert.equal(restored.store.getState().notes[0].content, note.content);
    const broken = storeHarness({ saved: '{broken' });
    assert.throws(() => broken.store.getState().saveNote(note));
    assert.equal(broken.persisted(), '{broken');
    assert.equal(broken.store.getState().notes.length, 0);
});
