import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/admin-auth';
import { ApiError, apiFailure, objectId, readBody, text } from '@/lib/api-validation';
import { validateParent } from '@/lib/folder-integrity';
import { Folder } from '@/models/Folder';
import { Note } from '@/models/Note';
import { Project } from '@/models/Project';

export async function GET() {
    try {
        await connectToDatabase();
        return NextResponse.json({ success: true, data: await Folder.find({}).lean() });
    } catch (error) { return apiFailure(error, 'Failed to fetch folders.'); }
}

export async function POST(req: Request) {
    const denied = requireAdmin(req); if (denied) return denied;
    try {
        const body = await readBody(req);
        const name = text(body.name ?? 'New Folder', 'Folder name', 120);
        await connectToDatabase();
        const parentId = await validateParent(body.parentId ?? 'root');
        return NextResponse.json({ success: true, data: await Folder.create({ name, parentId, isSystem: false }) });
    } catch (error) { return apiFailure(error, 'Failed to create folder.'); }
}

export async function PUT(req: Request) {
    const denied = requireAdmin(req); if (denied) return denied;
    try {
        const body = await readBody(req);
        const id = objectId(body.id);
        const updates: { name?: string; parentId?: string } = {};
        if (body.name !== undefined) updates.name = text(body.name, 'Folder name', 120);
        if (!Object.keys(updates).length && body.parentId === undefined) throw new ApiError(400, 'No changes supplied.');
        await connectToDatabase();
        const folder = await Folder.findById(id).lean();
        if (!folder) throw new ApiError(404, 'Folder not found.');
        if (folder.isSystem) throw new ApiError(403, 'System folders are protected.');
        if (body.parentId !== undefined) updates.parentId = await validateParent(body.parentId, id);
        const updated = await Folder.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
        if (!updated) throw new ApiError(404, 'Folder not found.');
        return NextResponse.json({ success: true, data: updated });
    } catch (error) { return apiFailure(error, 'Failed to update folder.'); }
}

export async function DELETE(req: Request) {
    const denied = requireAdmin(req); if (denied) return denied;
    try {
        const id = objectId(new URL(req.url).searchParams.get('id'));
        await connectToDatabase();
        const folder = await Folder.findById(id).lean();
        if (!folder) throw new ApiError(404, 'Folder not found.');
        if (folder.isSystem) throw new ApiError(403, 'System folders are protected.');
        const children = await Promise.all([Folder.exists({ parentId: id }), Note.exists({ parentId: id }), Project.exists({ category: id })]);
        if (children.some(Boolean)) throw new ApiError(409, 'Folder is not empty. Move or delete its contents first.');
        const deleted = await Folder.findByIdAndDelete(id);
        if (!deleted) throw new ApiError(404, 'Folder not found.');
        return NextResponse.json({ success: true });
    } catch (error) { return apiFailure(error, 'Failed to delete folder.'); }
}
