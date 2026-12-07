import { NextResponse } from 'next/server';

export class ApiError extends Error {
    constructor(public status: number, message: string) { super(message); }
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
    let body: unknown;
    try { body = await req.json(); } catch { throw new ApiError(400, 'Invalid JSON body.'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'Expected a JSON object.');
    return body as Record<string, unknown>;
}

export function objectId(value: unknown): string {
    if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) throw new ApiError(400, 'Invalid record ID.');
    return value.toLowerCase();
}

export function text(value: unknown, label: string, max: number, allowEmpty = false): string {
    if (typeof value !== 'string' || value.length > max || (!allowEmpty && !value.trim())) {
        throw new ApiError(400, `${label} must be ${allowEmpty ? '' : 'nonempty '}text of at most ${max} characters.`);
    }
    return allowEmpty ? value : value.trim();
}

export function apiFailure(error: unknown, fallback: string): NextResponse {
    if (error instanceof ApiError) return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    return NextResponse.json({ success: false, error: fallback }, { status: 500 });
}
