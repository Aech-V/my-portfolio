import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Notepad } from '@/models/Notepad';
import { requireAdmin } from '@/lib/admin-auth';

export async function POST(req: Request) {
    const denied = requireAdmin(req); if (denied) return denied;
    try {
        const { text } = await req.json();

        if (!text || typeof text !== 'string' || text.trim() === '') {
            return NextResponse.json({ success: false, error: 'Message cannot be empty.' }, { status: 400 });
        }

        if (text.length > 2500) {
            return NextResponse.json({ success: false, error: 'Payload exceeds character limit.' }, { status: 400 });
        }

        await connectToDatabase();

        await Notepad.create({ text });

        return NextResponse.json({ success: true, message: 'Saved successfully.' }, { status: 200 });

    } catch (error) {
        console.error('Notepad Save Error:', error);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}