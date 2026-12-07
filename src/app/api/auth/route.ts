import { NextResponse } from 'next/server';
import { isValidAdminKey } from '@/lib/admin-auth';
import { apiFailure, readBody } from '@/lib/api-validation';

export async function POST(req: Request) {
    if (!process.env.ADMIN_SECRET_KEY?.trim()) {
        return NextResponse.json({ success: false, error: 'Admin access is not configured.' }, { status: 503 });
    }
    try {
        const { key } = await readBody(req);
        if (!isValidAdminKey(key)) return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
        return NextResponse.json({ success: true });
    } catch (error) { return apiFailure(error, 'Authentication failed.'); }
}
