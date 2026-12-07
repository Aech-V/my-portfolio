import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Project } from '@/models/Project';
import { Note } from '@/models/Note';
import { requireAdmin } from '@/lib/admin-auth';
import { validateParent } from '@/lib/folder-integrity';
import { ApiError, apiFailure, objectId, readBody } from '@/lib/api-validation';
import { validateExternalUrl } from '@/lib/web-address';
import { validateCaseStudy } from '@/lib/project-validation';

function projectUrl(value: unknown) {
    try { return validateExternalUrl(value); }
    catch (error) { throw new ApiError(400, error instanceof Error ? error.message : 'Invalid project URL.'); }
}

export async function GET() {
    try {
        await connectToDatabase();
        const projects = await Project.find({}).lean();
        return NextResponse.json({ success: true, data: projects });
    } catch (error) {
        return apiFailure(error, 'Failed to fetch projects.');
    }
}

export async function POST(req: NextRequest) {
    const denied = requireAdmin(req); if (denied) return denied;

    try {
        const body = await readBody(req);
        const caseStudy = validateCaseStudy(body);
        const { name, category, description, liveUrl, githubUrl, techStack, features, docTitle, docContent } = body;
        const urls = { liveUrl: projectUrl(liveUrl), githubUrl: projectUrl(githubUrl) };

        await connectToDatabase();
        const parentId = await validateParent(category ?? 'root');
        let generatedDocId = undefined;

        if (typeof docTitle === 'string' && docTitle.trim() !== '') {
            const newNoteAsset = await Note.create({
                title: `${docTitle.trim()} - Documentation`,
                content: docContent || `Technical manual for ${name}.`,
                parentId
            });
            generatedDocId = newNoteAsset._id.toString();
        }

        const newProject = await Project.create({
            name, category: parentId, description, ...urls, techStack, features, ...caseStudy, documentationId: generatedDocId
        });

        return NextResponse.json({ success: true, data: newProject });
    } catch (error) {
        return apiFailure(error, 'Failed to create project.');
    }
}

export async function PUT(req: NextRequest) {
    const denied = requireAdmin(req); if (denied) return denied;

    try {
        const body = await readBody(req);
        const caseStudy = validateCaseStudy(body);
        const { id, name, category, description, liveUrl, githubUrl, techStack, features } = body;
        const urls = { ...(liveUrl === undefined ? {} : { liveUrl: projectUrl(liveUrl) }), ...(githubUrl === undefined ? {} : { githubUrl: projectUrl(githubUrl) }) };

        const projectId = objectId(id);
        await connectToDatabase();
        const parentId = category === undefined ? undefined : await validateParent(category);
        const updatedProject = await Project.findByIdAndUpdate(
            projectId,
            { name, category: parentId, description, ...urls, techStack, features, ...caseStudy },
            { new: true, runValidators: true }
        );

        if (!updatedProject) throw new ApiError(404, 'Project not found.');
        return NextResponse.json({ success: true, data: updatedProject });
    } catch (error) {
        return apiFailure(error, 'Failed to update project.');
    }
}

export async function DELETE(req: NextRequest) {
    const denied = requireAdmin(req); if (denied) return denied;
    try {
        const body = await readBody(req);
        const id = objectId(body.id);

        if (!id) {
            return NextResponse.json({ success: false, error: 'Project ID is missing from request body' }, { status: 400 });
        }

        await connectToDatabase();

        // 3. Find the project
        const projectToDelete = await Project.findById(id);
        if (!projectToDelete) {
            return NextResponse.json({ success: false, error: 'Project not found in database' }, { status: 404 });
        }

        // 4. Delete linked documentation note if it exists
        if (projectToDelete.documentationId) {
            try {
                await Note.findByIdAndDelete(projectToDelete.documentationId);
            } catch (noteErr) {
                console.error("Could not delete linked documentation note:", noteErr);
            }
        }

        // 5. Delete the project permanently
        await Project.findByIdAndDelete(id);

        return NextResponse.json({ success: true });
        
    } catch (error) {
        console.error("FATAL DELETE API ERROR:", error);
        return apiFailure(error, 'Failed to delete project.');
    }
}
