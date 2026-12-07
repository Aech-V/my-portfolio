export async function readBoundedText(response: Response, limit = 100_000): Promise<string> {
    const tooLarge = () => new Error('This file is too large to preview. View it on GitHub.');
    if (Number(response.headers.get('content-length')) > limit) { await response.body?.cancel(); throw tooLarge(); }
    if (!response.body) return '';
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let bytes = 0;
    let text = '';
    try {
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            bytes += value.byteLength;
            if (bytes > limit) { await reader.cancel(); throw tooLarge(); }
            text += decoder.decode(value, { stream: true });
        }
        return text + decoder.decode();
    } finally { reader.releaseLock(); }
}
