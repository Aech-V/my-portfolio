import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { key } = await req.json();
        if (key === process.env.ADMIN_SECRET_KEY) {
            return NextResponse.json({ success: true }, { status: 200 });
        }
        
        return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });

    } catch (error) {
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}