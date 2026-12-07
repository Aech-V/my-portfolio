const test = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./helpers/load-source.cjs');
const { resolveWebAddress, parseRepository, validateExternalUrl } = loadSource('src/lib/web-address.ts');
test('URL routing uses exact origin and normalizes internal aliases, hosts and searches', () => {
    const origin = 'https://portfolio.test';
    assert.equal(resolveWebAddress('admin', origin).url, '/admin');
    assert.equal(resolveWebAddress('https://portfolio.test/start', origin).external, false);
    for (const url of ['https://portfolio.test.evil.com/', 'https://evil.com/?portfolio.test', 'http://portfolio.test/start', 'https://portfolio.test:8080/start']) assert.equal(resolveWebAddress(url, origin).external, true);
    assert.equal(resolveWebAddress('example.com', origin).url, 'https://example.com/');
    assert.equal(resolveWebAddress('React architecture', origin).url, 'https://www.google.com/search?q=React%20architecture');
});
test('unsafe schemes, credentials, protocol-relative URLs and recursive OS frames are rejected', () => {
    for (const input of ['javascript:alert(1)', 'data:text/html,test', 'file:///secret', 'https://user:password@example.com', '//evil.com', '/']) assert.throws(() => resolveWebAddress(input, 'https://portfolio.test'));
});
test('repository URLs require exact GitHub hostname and a real owner/repo path', () => {
    assert.equal(parseRepository('https://github.com/owner/repo.git').url, 'https://github.com/owner/repo');
    for (const input of ['https://evil.com/github.com/owner/repo', 'https://github.com.evil.com/owner/repo', 'https://github.com/owner', 'https://github.com/owner/repo/tree/main', 'javascript:alert(1)']) assert.throws(() => parseRepository(input));
});
test('published project URLs cannot become searches or use executable schemes', () => {
    assert.equal(validateExternalUrl(''), '');
    assert.equal(validateExternalUrl('https://example.com'), 'https://example.com/');
    for (const input of ['A project', '/start', 'javascript:alert(1)', {}, 'https://secret@example.com']) assert.throws(() => validateExternalUrl(input));
});
