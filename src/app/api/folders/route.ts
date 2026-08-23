import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Folder } from '@/models/Folder';

export async function GET() {
    try {
        await connectToDatabase();
        // Fetch all folders
        let folders = await Folder.find({}).lean();

        return NextResponse.json({ success: true, data: folders });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch folders' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { name, parentId } = await req.json();
        await connectToDatabase();
        const newFolder = await Folder.create({ name: name || 'New Folder', parentId: parentId || 'root', isSystem: false });
        return NextResponse.json({ success: true, data: newFolder });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to create folder' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const { id, name, parentId } = await req.json();
        await connectToDatabase();
        const updated = await Folder.findByIdAndUpdate(id, { name, parentId }, { new: true });
        return NextResponse.json({ success: true, data: updated });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to update folder' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        await connectToDatabase();

        const folder = await Folder.findById(id);
        if (folder && folder.isSystem) {
            return NextResponse.json({ success: false, error: 'System folders are protected' }, { status: 403 });
        }

        await Folder.findByIdAndDelete(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to delete folder' }, { status: 500 });
    }
}