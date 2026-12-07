import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

export function isValidAdminKey(key: unknown): boolean {
    const secret = process.env.ADMIN_SECRET_KEY;
    if (!secret?.trim() || typeof key !== 'string' || !key.trim() || key.length > 1024) return false;
    const digest = (value: string) => createHash('sha256').update(value).digest();
    return timingSafeEqual(digest(key), digest(secret));
}

/** Check every editorial mutation before parsing input or accessing MongoDB. */
export function requireAdmin(req: Request): NextResponse | null {
    if (!process.env.ADMIN_SECRET_KEY?.trim()) {
        return NextResponse.json({ success: false, error: 'Admin access is not configured.' }, { status: 503 });
    }
    return isValidAdminKey(req.headers.get('x-admin-key'))
        ? null
        : NextResponse.json({ success: false, error: 'Unauthorized access.' }, { status: 401 });
}
