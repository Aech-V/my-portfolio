export class RequestError extends Error {
    constructor(message: string, public status: number) { super(message); }
}

export async function requestData<T>(path: string, options?: RequestInit): Promise<T> {
    let response: Response;
    try { response = await fetch(path, options); }
    catch { throw new RequestError('Could not reach the server. Check your connection and retry.', 0); }
    let result: { success?: boolean; data: T; error?: string };
    try { result = await response.json(); }
    catch { throw new RequestError('The server returned an unreadable response.', response.status); }
    if (!response.ok || result.success !== true) throw new RequestError(result.error || 'The request failed. Please retry.', response.status);
    return result.data;
}
