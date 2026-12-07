export function resolveWebAddress(input: string, origin: string) {
    let value = input.trim();
    if (!value) throw new Error('Enter a web address.');
    if (value === 'start' || value === 'admin') value = `/${value}`;
    if (value.startsWith('//') || value.includes('\\')) throw new Error('Use a full HTTP or HTTPS address.');
    if (!value.startsWith('/') && !/^[a-z][a-z\d+.-]*:/i.test(value)) {
        value = /\s/.test(value) || !value.includes('.')
            ? `https://www.google.com/search?q=${encodeURIComponent(value)}`
            : `https://${value}`;
    }
    let url: URL;
    try { url = new URL(value, origin); }
    catch { throw new Error('Enter a valid web address.'); }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
        throw new Error('Only HTTP and HTTPS addresses without credentials are supported.');
    }
    const external = url.origin !== new URL(origin).origin;
    if (!external && !['/start', '/admin'].includes(url.pathname)) {
        throw new Error('Use Start or Admin for internal browser pages.');
    }
    return { url: external ? url.href : url.pathname + url.search + url.hash, external };
}

export function parseRepository(input: string) {
    const url = new URL(input);
    if (url.protocol !== 'https:' || url.hostname !== 'github.com' || url.username || url.password) throw new Error('Choose an HTTPS repository on github.com.');
    const parts = url.pathname.split('/').filter(Boolean);
    const [owner, rawRepo] = parts;
    const repo = rawRepo?.replace(/\.git$/, '');
    if (parts.length !== 2 || !owner || !repo || !/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repo)) throw new Error('Use a GitHub URL with an owner and repository.');
    return { owner, repo, url: `https://github.com/${owner}/${repo}` };
}

export function validateExternalUrl(value: unknown): string {
    if (value === undefined || value === '') return '';
    if (typeof value !== 'string' || value.length > 2048) throw new Error('Use an HTTP or HTTPS URL with at most 2,048 characters.');
    let url: URL;
    try { url = new URL(value); } catch { throw new Error('Use a full HTTP or HTTPS URL.'); }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Use an HTTP or HTTPS URL without credentials.');
    return url.href;
}
