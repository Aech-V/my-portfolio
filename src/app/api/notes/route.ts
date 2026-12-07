import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/admin-auth';
import { ApiError, apiFailure, objectId, readBody, text } from '@/lib/api-validation';
import { validateParent } from '@/lib/folder-integrity';
import { Note } from '@/models/Note';
import { Project } from '@/models/Project';

export async function GET() {
    try {
        await connectToDatabase();
        return NextResponse.json({ success: true, data: await Note.find({}).sort({ updatedAt: -1 }).lean() });
    } catch (error) { return apiFailure(error, 'Failed to fetch notes.'); }
}

export async function POST(req: Request) {
    const denied = requireAdmin(req); if (denied) return denied;
    try {
        const body = await readBody(req);
        const title = text(body.title ?? 'Untitled', 'Title', 200);
        const content = text(body.content ?? '', 'Content', 100_000, true);
        await connectToDatabase();
        const parentId = await validateParent(body.parentId ?? 'documents');
        return NextResponse.json({ success: true, data: await Note.create({ title, content, parentId }) });
    } catch (error) { return apiFailure(error, 'Failed to create note.'); }
}

export async function PUT(req: Request) {
    const denied = requireAdmin(req); if (denied) return denied;
    try {
        const body = await readBody(req);
        const id = objectId(body.id);
        const updates: { title?: string; content?: string; parentId?: string } = {};
        if (body.title !== undefined) updates.title = text(body.title, 'Title', 200);
        if (body.content !== undefined) updates.content = text(body.content, 'Content', 100_000, true);
        if (!Object.keys(updates).length && body.parentId === undefined) throw new ApiError(400, 'No changes supplied.');
        await connectToDatabase();
        const note = await Note.findById(id).lean();
        if (!note) throw new ApiError(404, 'Note not found.');
        if (body.parentId !== undefined) {
            updates.parentId = await validateParent(body.parentId);
            if (updates.parentId !== note.parentId && await Project.exists({ documentationId: id })) {
                throw new ApiError(409, 'Move linked documentation through its project.');
            }
        }
        const updated = await Note.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
        if (!updated) throw new ApiError(404, 'Note not found.');
        return NextResponse.json({ success: true, data: updated });
    } catch (error) { return apiFailure(error, 'Failed to update note.'); }
}

export async function DELETE(req: Request) {
    const denied = requireAdmin(req); if (denied) return denied;
    try {
        const id = objectId(new URL(req.url).searchParams.get('id'));
        await connectToDatabase();
        if (await Project.exists({ documentationId: id })) throw new ApiError(409, 'Documentation is linked to a project and cannot be deleted separately.');
        const deleted = await Note.findByIdAndDelete(id);
        if (!deleted) throw new ApiError(404, 'Note not found.');
        return NextResponse.json({ success: true });
    } catch (error) { return apiFailure(error, 'Failed to delete note.'); }
}
