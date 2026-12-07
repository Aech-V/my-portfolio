const test = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./helpers/load-source.cjs');

const A = 'a'.repeat(24), B = 'b'.repeat(24), C = 'c'.repeat(24);
function harness(route, { env = { ADMIN_SECRET_KEY: 'test-admin-key' }, folders = [], notes = [], projects = [] } = {}) {
    const writes = [], calls = [];
    const data = { Folder: folders, Note: notes, Project: projects, Notepad: [] };
    const mocks = { '@/lib/mongodb': { connectToDatabase: async () => calls.push('connect') } };
    for (const [name, records] of Object.entries(data)) {
        const match = (record, query) => Object.entries(query).every(([key, value]) => record[key] === value);
        const query = value => ({ lean: async () => value, sort() { return this; }, then: (resolve, reject) => Promise.resolve(value).then(resolve, reject) });
        mocks['@/models/' + name] = { [name]: {
            find: filter => query(records.filter(record => match(record, filter))),
            findById: id => query(records.find(record => record._id === id) ?? null),
            exists: async filter => records.some(record => match(record, filter)),
            create: async body => { writes.push({ name, operation: 'create', body }); return { _id: C, ...body }; },
            findByIdAndUpdate: async (id, body, options) => {
                writes.push({ name, operation: 'update', id, body, options });
                const record = records.find(record => record._id === id);
                return record ? { ...record, ...(body.$set ?? body) } : null;
            },
            findByIdAndDelete: async id => { writes.push({ name, operation: 'delete', id }); return records.find(record => record._id === id) ?? null; },
        } };
    }
    return { api: loadSource('src/app/api/' + route + '/route.ts', { mocks, env }), writes, calls };
}
function request(route, method, body, key = 'test-admin-key', raw = false) {
    return new Request('http://localhost/api/' + route + '?id=' + A, {
        method, headers: { 'Content-Type': 'application/json', ...(key === null ? {} : { 'x-admin-key': key }) },
        ...(method === 'DELETE' && route !== 'projects' ? {} : { body: raw ? body : JSON.stringify(body) }),
    });
}

test('project case-study validation rejects malformed editorial fields before database access', async () => {
    for (const method of ['POST', 'PUT']) {
        for (const fields of [{ featured: 'true' }, { featuredOrder: -1 }, { featuredOrder: 1.5 }, { outcomes: [''] }, { decisions: [false] }, { role: 'x'.repeat(201) }, { additionalSourceUrls: ['javascript:alert(1)'] }]) {
            const h = harness('projects');
            const response = await h.api[method](request('projects', method, { id: A, name: 'Project', description: 'Summary', ...fields }));
            assert.equal(response.status, 400);
            assert.equal(h.calls.length, 0);
            assert.equal(h.writes.length, 0);
        }
    }
});
test('project edits preserve case-study fields omitted by older clients', async () => {
    const h = harness('projects', { projects: [{ _id: A, name: 'Project', featured: true, role: 'Engineer', outcomes: ['Implemented workflow'] }] });
    const response = await h.api.PUT(request('projects', 'PUT', { id: A, name: 'Renamed' }));
    const result = await response.json();
    assert.equal(result.data.featured, true);
    assert.equal(result.data.role, 'Engineer');
    assert.deepEqual(result.data.outcomes, ['Implemented workflow']);
});
test('project writes persist normalized case studies and curated ranking', async () => {
    const h = harness('projects');
    const response = await h.api.POST(request('projects', 'POST', { name: 'Project', description: 'Summary', featured: true, featuredOrder: 2, role: ' Engineer ', outcomes: [' Built workflow '], additionalSourceUrls: ['https://github.com/owner/backend'] }));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.data.role, 'Engineer');
    assert.equal(result.data.featuredOrder, 2);
    assert.deepEqual(result.data.outcomes, ['Built workflow']);
});

for (const [route, methods] of Object.entries({ notes: ['POST', 'PUT', 'DELETE'], folders: ['POST', 'PUT', 'DELETE'], projects: ['POST', 'PUT', 'DELETE'], notepad: ['POST'] })) {
    for (const method of methods) {
        test(route + ' ' + method + ' rejects missing/wrong credentials before database access', async () => {
            for (const key of [null, '', 'incorrect']) {
                const h = harness(route);
                const response = await h.api[method](request(route, method, { id: A, title: 'Note', content: 'Text', name: 'Folder' }, key));
                assert.equal(response.status, 401);
                assert.equal(h.calls.length, 0);
                assert.equal(h.writes.length, 0);
            }
        });
        test(route + ' ' + method + ' fails closed without a configured secret', async () => {
            for (const secret of [undefined, '', '   ']) {
                const h = harness(route, { env: { ADMIN_SECRET_KEY: secret } });
                assert.equal((await h.api[method](request(route, method, { id: A }))).status, 503);
                assert.equal(h.calls.length, 0);
                assert.equal(h.writes.length, 0);
            }
        });
    }
}
test('login rejects omitted/blank/non-string keys and malformed JSON', async () => {
    const { api } = harness('auth');
    for (const key of [undefined, '', '  ', 10, {}, 'incorrect']) {
        assert.equal((await api.POST(request('auth', 'POST', { key }))).status, 401);
    }
    assert.equal((await api.POST(request('auth', 'POST', '{', null, true))).status, 400);
    assert.equal((await api.POST(request('auth', 'POST', { key: 'test-admin-key' }))).status, 200);
    for (const secret of [undefined, '', '   ']) {
        const h = harness('auth', { env: { ADMIN_SECRET_KEY: secret } });
        assert.equal((await h.api.POST(request('auth', 'POST', {}))).status, 503);
    }
});
test('public reads remain accessible without credentials', async () => {
    for (const route of ['notes', 'folders', 'projects']) {
        assert.equal((await harness(route).api.GET()).status, 200);
    }
});
test('note creation saves the requested existing parent', async () => {
    const h = harness('notes', { folders: [{ _id: B, parentId: 'root' }] });
    const response = await h.api.POST(request('notes', 'POST', { title: 'Copied note', content: 'Original text', parentId: B }));
    assert.equal(response.status, 200);
    assert.equal(h.writes[0].body.parentId, B);
});
test('note move updates the existing ID without create/delete or overwriting content', async () => {
    const h = harness('notes', { notes: [{ _id: A, title: 'Original', content: 'Keep me', parentId: 'documents' }], folders: [{ _id: B, parentId: 'root' }] });
    const response = await h.api.PUT(request('notes', 'PUT', { id: A, parentId: B }));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.data._id, A);
    assert.equal(result.data.content, 'Keep me');
    assert.equal(result.data.parentId, B);
    assert.deepEqual(h.writes.map(write => write.operation), ['update']);
    assert.equal(h.writes[0].options.runValidators, true);
});
test('invalid/missing destinations fail without changing a note', async () => {
    for (const parentId of ['not-an-id', B]) {
        const h = harness('notes', { notes: [{ _id: A, parentId: 'documents' }] });
        assert.equal((await h.api.PUT(request('notes', 'PUT', { id: A, parentId }))).status, 400);
        assert.equal(h.writes.length, 0);
    }
});
test('linked project documentation cannot be separately deleted or moved', async () => {
    const setup = { notes: [{ _id: A, parentId: 'documents' }], projects: [{ _id: C, documentationId: A }] };
    for (const method of ['PUT', 'DELETE']) {
        const h = harness('notes', setup);
        assert.equal((await h.api[method](request('notes', method, { id: A, parentId: 'root' }))).status, 409);
        assert.equal(h.writes.length, 0);
    }
});
test('system folders reject both rename/move and delete', async () => {
    for (const method of ['PUT', 'DELETE']) {
        const h = harness('folders', { folders: [{ _id: A, parentId: 'root', isSystem: true }] });
        assert.equal((await h.api[method](request('folders', method, { id: A, name: 'Changed', parentId: 'documents' }))).status, 403);
        assert.equal(h.writes.length, 0);
    }
});
test('folder moves reject self, descendant, and preexisting cyclic parents', async () => {
    for (const parentId of [A, B]) {
        const h = harness('folders', { folders: [{ _id: A, parentId: 'root' }, { _id: B, parentId: A }] });
        assert.equal((await h.api.PUT(request('folders', 'PUT', { id: A, parentId }))).status, 409);
        assert.equal(h.writes.length, 0);
    }
    const h = harness('folders', { folders: [{ _id: A, parentId: 'root' }, { _id: B, parentId: B }] });
    assert.equal((await h.api.PUT(request('folders', 'PUT', { id: A, parentId: B }))).status, 409);
    assert.equal(h.writes.length, 0);
});
test('folders containing notes, projects, or child folders cannot be deleted', async () => {
    for (const contents of [{ notes: [{ _id: B, parentId: A }] }, { projects: [{ _id: B, category: A }] }, { folders: [{ _id: B, parentId: A }] }]) {
        const h = harness('folders', { ...contents, folders: [{ _id: A, parentId: 'root' }, ...(contents.folders ?? [])] });
        assert.equal((await h.api.DELETE(request('folders', 'DELETE'))).status, 409);
        assert.equal(h.writes.length, 0);
    }
});
test('empty nonsystem folders can be deleted by an admin', async () => {
    const h = harness('folders', { folders: [{ _id: A, parentId: 'root' }] });
    assert.equal((await h.api.DELETE(request('folders', 'DELETE'))).status, 200);
    assert.equal(h.writes.length, 1);
});
test('invalid JSON, IDs, and content are rejected without writes', async () => {
    for (const route of ['notes', 'folders']) {
        for (const body of [{ id: 'invalid' }, [], null]) {
            const h = harness(route);
            assert.equal((await h.api.PUT(request(route, 'PUT', body))).status, 400);
            assert.equal(h.writes.length, 0);
        }
        assert.equal((await harness(route).api.POST(request(route, 'POST', '{', 'test-admin-key', true))).status, 400);
    }
    const h = harness('notes');
    assert.equal((await h.api.POST(request('notes', 'POST', { content: 'x'.repeat(100_001) }))).status, 400);
    assert.equal(h.writes.length, 0);
});
test('missing records return 404 instead of a successful null result', async () => {
    for (const route of ['notes', 'folders']) {
        for (const method of ['PUT', 'DELETE']) {
            const h = harness(route);
            assert.equal((await h.api[method](request(route, method, { id: A, title: 'Name', name: 'Name' }))).status, 404);
        }
    }
});

test('uppercase object IDs cannot bypass documentation or folder protections', async () => {
    const h = harness('notes', { notes: [{ _id: A, parentId: 'documents' }], projects: [{ _id: C, documentationId: A }] });
    const req = new Request('http://localhost/api/notes?id=' + A.toUpperCase(), { method: 'DELETE', headers: { 'x-admin-key': 'test-admin-key' } });
    assert.equal((await h.api.DELETE(req)).status, 409);
    assert.equal(h.writes.length, 0);
    const f = harness('folders', { folders: [{ _id: A, parentId: 'root' }, { _id: B, parentId: A }] });
    assert.equal((await f.api.PUT(request('folders', 'PUT', { id: A.toUpperCase(), parentId: B.toUpperCase() }))).status, 409);
    assert.equal(f.writes.length, 0);
});

test('project writes normalize folder IDs so nonempty deletion checks find their children', async () => {
    const setup = { folders: [{ _id: B, parentId: 'root' }], projects: [{ _id: A, category: 'root' }] };
    const create = harness('projects', setup);
    assert.equal((await create.api.POST(request('projects', 'POST', { name: 'Project', category: B.toUpperCase(), docTitle: 'Guide' }))).status, 200);
    assert.equal(create.writes.find(write => write.name === 'Note').body.parentId, B);
    assert.equal(create.writes.find(write => write.name === 'Project').body.category, B);
    const update = harness('projects', setup);
    assert.equal((await update.api.PUT(request('projects', 'PUT', { id: A.toUpperCase(), category: B.toUpperCase() }))).status, 200);
    assert.equal(update.writes[0].id, A);
    assert.equal(update.writes[0].body.category, B);
});

test('project writes reject unsafe links before database access or documentation creation', async () => {
    for (const method of ['POST', 'PUT']) {
        const h = harness('projects');
        assert.equal((await h.api[method](request('projects', method, { id: A, name: 'Project', liveUrl: 'javascript:alert(1)', docTitle: 'Guide' }))).status, 400);
        assert.equal(h.calls.length, 0);
        assert.equal(h.writes.length, 0);
    }
});
