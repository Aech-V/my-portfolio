const test = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./helpers/load-source.cjs');
const content = loadSource('src/lib/project-content.ts');
const curated = loadSource('src/data/curated-projects.ts');

test('curated projects have unique shareable paths and safe source/demo links', () => {
    const paths = curated.curatedProjects.map(content.projectPath);
    assert.equal(new Set(paths).size, curated.curatedProjects.length);
    for (const project of curated.curatedProjects) {
        assert.equal(content.isProjectItem(project), true);
        for (const url of [project.githubUrl, project.liveUrl, ...(project.additionalSourceUrls ?? [])]) assert.equal(content.safePublicUrl(url), new URL(url).href);
    }
});
test('curated content remains available and repository duplicates are suppressed', () => {
    assert.equal(curated.portfolioProjects([]).length, 5);
    const additional = [{ _id: 'database-copy', name: 'Old Synced', description: 'Old copy', githubUrl: 'https://github.com/Aech-V/synced-backend.git/' }, { _id: 'another', name: 'Another', description: 'Additional' }];
    const merged = curated.portfolioProjects(additional);
    assert.equal(merged.length, 6);
    assert.equal(merged.some(project => project._id === 'database-copy'), false);
    assert.equal(merged.some(project => project._id === 'another'), true);
});
test('featured ordering is explicit, stable and does not mutate input', () => {
    const projects = [{ _id: 'b', name: 'B', featured: true, featuredOrder: 2 }, { _id: 'x', name: 'X' }, { _id: 'c', name: 'C', featured: true, featuredOrder: 1 }, { _id: 'a', name: 'A', featured: true, featuredOrder: 2 }];
    assert.deepEqual(Array.from(content.featuredProjects(projects), project => project._id), ['c', 'a', 'b']);
    assert.equal(projects[0]._id, 'b');
});
test('legacy projects remain valid; malformed case-study responses are rejected', () => {
    const legacy = { _id: 'id', name: 'Project', description: 'Summary' };
    assert.equal(content.isProjectItem(legacy), true);
    for (const invalid of [{ featured: 'true' }, { featuredOrder: NaN }, { outcomes: [42] }, { problem: {} }, { additionalSourceUrls: [false] }]) assert.equal(content.isProjectItem({ ...legacy, ...invalid }), false);
});
test('public links reject active schemes, credentials, invalid résumé paths and email query injection', () => {
    for (const url of ['javascript:alert(1)', 'data:text/html,hi', '//evil.example/file.pdf', 'https://user:secret@example.com']) assert.equal(content.safePublicUrl(url), null);
    for (const path of ['/../private.pdf', '//evil.example/a.pdf', '/file\\name.pdf', '/file.pdf?x=1', '/api/private']) assert.equal(content.safeResumeUrl(path), null);
    assert.equal(content.safeResumeUrl('/resume/victor.pdf'), '/resume/victor.pdf');
    assert.equal(content.contactUrl('victor@example.com?bcc=other@example.com'), null);
    assert.equal(content.contactUrl('victor@example.com'), 'mailto:victor@example.com');
});
function publishedHarness({ record = null, fail = false } = {}) {
    let connections = 0;
    const api = loadSource('src/lib/published-projects.ts', { mocks: {
        'server-only': {}, react: { cache: fn => fn },
        '@/lib/mongodb': { connectToDatabase: async () => { connections++; if (fail) throw new Error('Private connection detail'); } },
        '@/models/Project': { Project: { findById: () => ({ lean: async () => record }), find: () => ({ lean: async () => record ? [record] : [] }) } },
    } });
    return { api, connections: () => connections };
}
test('curated and invalid project routes avoid database access', async () => {
    const h = publishedHarness({ fail: true });
    assert.equal((await h.api.getPublishedProject('synced')).status, 'found');
    assert.equal((await h.api.getPublishedProject('not-a-project')).status, 'missing');
    assert.equal(h.connections(), 0);
});
test('missing records and database outages have different public states', async () => {
    const id = 'a'.repeat(24);
    assert.equal((await publishedHarness().api.getPublishedProject(id)).status, 'missing');
    const unavailable = await publishedHarness({ fail: true }).api.getPublishedProject(id);
    assert.equal(unavailable.status, 'unavailable');
    assert.equal(JSON.stringify(unavailable).includes('Private'), false);
});
test('published records expose only supported public fields and reject malformed data', async () => {
    const id = 'a'.repeat(24);
    const h = publishedHarness({ record: { _id: id, name: 'Database project', description: 'Summary', category: 'root', privateField: 'hidden', outcomes: ['Built a workflow'] } });
    const result = await h.api.getPublishedProject(id);
    assert.equal(result.status, 'found');
    assert.equal(result.project.privateField, undefined);
    assert.equal((await publishedHarness({ record: { _id: id, name: 'Malformed', description: {} } }).api.getPublishedProject(id)).status, 'unavailable');
});
