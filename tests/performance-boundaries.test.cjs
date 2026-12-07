const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { loadSource } = require('./helpers/load-source.cjs');

test('repository caches enforce capacity, recent use and expiration without renewing stale data', () => {
    const { BoundedCache } = loadSource('src/lib/bounded-cache.ts');
    let now = 0;
    const cache = new BoundedCache(2, 100, () => now);
    cache.set('a', 1); cache.set('b', 2);
    assert.equal(cache.get('a'), 1);
    cache.set('c', 3);
    assert.equal(cache.get('b'), undefined);
    now = 99; assert.equal(cache.get('a'), 1);
    now = 100; assert.equal(cache.get('a'), undefined);
});

test('source preview bounds bytes even with a missing or misleading content length', async () => {
    const { readBoundedText } = loadSource('src/lib/bounded-text.ts', { globals: { TextDecoder } });
    assert.equal(await readBoundedText(new Response('Hello')), 'Hello');
    assert.equal(await readBoundedText(new Response('é'), 2), 'é');
    let cancelled = false;
    const body = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(4)); controller.enqueue(new Uint8Array(4)); }, cancel() { cancelled = true; } });
    await assert.rejects(readBoundedText(new Response(body, { headers: { 'content-length': '1' } }), 5), /too large/);
    assert.equal(cancelled, true);
    await assert.rejects(readBoundedText(new Response('four', { headers: { 'content-length': '4' } }), 3), /too large/);
});

test('shell skips unchanged successful writes but retries failures and replaces external changes', () => {
    const { shellStorage } = loadSource('src/lib/shell-storage.ts');
    let data = null, writes = 0, fail = false;
    const adapter = shellStorage(() => ({ getItem: () => data, setItem: (_key, value) => { writes++; if (fail) throw Error('Quota'); data = value; }, removeItem: () => { data = null; } }));
    adapter.setItem('shell', 'one'); adapter.setItem('shell', 'one');
    assert.equal(writes, 1);
    data = 'external'; adapter.setItem('shell', 'one'); assert.equal(data, 'one');
    fail = true; adapter.setItem('shell', 'two'); fail = false; adapter.setItem('shell', 'two'); assert.equal(data, 'two');
    adapter.removeItem('shell'); adapter.setItem('shell', 'two'); assert.equal(data, 'two');
});

function luminance(hex) {
    const channels = hex.match(/\w\w/g).map(value => parseInt(value, 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}
test('actual theme text, muted text, links and feedback meet 4.5:1 on app surfaces', () => {
    const css = fs.readFileSync('src/app/globals.css', 'utf8');
    for (const mode of ['dark', 'light']) {
        const block = css.match(new RegExp(`\\.os-theme\\[data-theme="${mode}"\\] \\{([^}]+)\\}`))[1];
        const tokens = Object.fromEntries([...block.matchAll(/--os-(\w+): #([a-f\d]{6});/g)].map(match => [match[1], match[2]]));
        for (const foreground of ['text', 'muted', 'accent', 'danger', 'warning']) for (const background of ['surface', 'panel', 'toolbar', 'field']) {
            const a = luminance(tokens[foreground]), b = luminance(tokens[background]);
            const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
            assert.ok(ratio >= 4.5, `${mode} ${foreground} on ${background}: ${ratio.toFixed(2)}`);
        }
    }
});
