const test = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./helpers/load-source.cjs');
function deferred() { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; }
const response = data => ({ ok: true, status: 200, json: async () => ({ success: true, data }) });
test('API client rejects HTTP errors, unsuccessful payloads, malformed JSON, and network failures', async () => {
    for (const fake of [
        async () => ({ ok: false, status: 403, json: async () => ({ success: true }) }),
        async () => ({ ok: true, status: 200, json: async () => ({ success: false, error: 'Validation failed' }) }),
        async () => ({ ok: true, status: 200, json: async () => { throw new Error('JSON'); } }),
        async () => { throw new Error('Network'); },
    ]) {
        const { requestData } = loadSource('src/lib/api-client.ts', { globals: { fetch: fake } });
        await assert.rejects(requestData('/api/projects'));
    }
});
test('simultaneous readers share one request and reuse the result after remount', async () => {
    const wait = deferred(); let calls = 0;
    const store = loadSource('src/store/useContentStore.ts', { globals: { fetch: async () => { calls++; return wait.promise; } } }).useContentStore;
    const first = store.getState().load('notes');
    const second = store.getState().load('notes');
    assert.equal(first, second);
    wait.resolve(response([{ _id: 'note', title: 'Guide', content: 'Text' }]));
    await first; await store.getState().load('notes');
    assert.equal(calls, 1);
    assert.equal(store.getState().notes[0].title, 'Guide');
    assert.equal(store.getState().loading.notes, false);
});
test('failed refresh retains existing content and retry clears the error', async () => {
    let fail = false;
    const store = loadSource('src/store/useContentStore.ts', { globals: { fetch: async () => {
        if (fail) throw new Error('Offline');
        return response([{ _id: 'project', name: 'Project', description: 'Text' }]);
    } } }).useContentStore;
    await store.getState().load('projects');
    fail = true; await store.getState().load('projects', true);
    assert.equal(store.getState().projects.length, 1);
    assert.match(store.getState().errors.projects, /reach the server/);
    fail = false; await store.getState().load('projects', true);
    assert.equal(store.getState().errors.projects, null);
});
test('invalidation waits for an old read then fetches fresh post-mutation content', async () => {
    const oldRead = deferred(); let calls = 0;
    const store = loadSource('src/store/useContentStore.ts', { globals: { fetch: async () => {
        calls++; return calls === 1 ? oldRead.promise : response([{ _id: 'new', name: 'Updated', description: 'Text' }]);
    } } }).useContentStore;
    const old = store.getState().load('projects');
    const refresh = store.getState().invalidate('projects');
    oldRead.resolve(response([{ _id: 'old', name: 'Old', description: 'Text' }]));
    await old; await refresh;
    assert.equal(calls, 2);
    assert.equal(store.getState().projects[0]._id, 'new');
});

test('malformed collection rows become a recoverable error instead of entering app state', async () => {
    const store = loadSource('src/store/useContentStore.ts', { globals: { fetch: async () => response([{ _id: 'broken', name: {} }]) } }).useContentStore;
    await store.getState().load('projects');
    assert.equal(store.getState().projects.length, 0);
    assert.match(store.getState().errors.projects, /invalid collection/);
});
