import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Note } from '@/models/Note';

export async function GET() {
    try {
        await connectToDatabase();
        const notes = await Note.find({}).sort({ updatedAt: -1 }).lean();
        return NextResponse.json({ success: true, data: notes });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch notes' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { title, content } = await req.json();
        await connectToDatabase();
        const newNote = await Note.create({ title: title || 'Untitled', content });
        return NextResponse.json({ success: true, data: newNote });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to save new note' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const { id, title, content } = await req.json();
        if (!id) return NextResponse.json({ success: false, error: 'Note ID required for update' }, { status: 400 });

        await connectToDatabase();
        const updatedNote = await Note.findByIdAndUpdate(id, { title, content }, { new: true });
        return NextResponse.json({ success: true, data: updatedNote });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to update note' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ success: false, error: 'Note ID required' }, { status: 400 });

        await connectToDatabase();
        await Note.findByIdAndDelete(id);

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to delete note' }, { status: 500 });
    }
}