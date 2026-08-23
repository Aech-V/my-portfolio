import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Project } from '@/models/Project';
import { Note } from '@/models/Note';

// Security Interceptor
const isAuthenticated = (req: NextRequest | Request) => {
    const adminKey = req.headers.get('x-admin-key');
    return adminKey === process.env.ADMIN_SECRET_KEY;
};

export async function GET() {
    try {
        await connectToDatabase();
        const projects = await Project.find({}).lean();
        return NextResponse.json({ success: true, data: projects });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized Access' }, { status: 401 });

    try {
        const body = await req.json();
        const { name, category, description, liveUrl, githubUrl, techStack, features, docTitle, docContent } = body;

        await connectToDatabase();
        let generatedDocId = undefined;

        if (docTitle && docTitle.trim() !== '') {
            const newNoteAsset = await Note.create({
                title: `${docTitle.trim()} - Documentation`,
                content: docContent || `Technical manual for ${name}.`,
                parentId: category || 'root' // <-- NEW: Saves to the exact same folder as the project
            });
            generatedDocId = newNoteAsset._id.toString();
        }

        const newProject = await Project.create({
            name, category, description, liveUrl, githubUrl, techStack, features, documentationId: generatedDocId
        });

        return NextResponse.json({ success: true, data: newProject });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to create' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized Access' }, { status: 401 });

    try {
        const body = await req.json();
        const { id, name, category, description, liveUrl, githubUrl, techStack, features } = body;

        await connectToDatabase();
        const updatedProject = await Project.findByIdAndUpdate(
            id,
            { name, category, description, liveUrl, githubUrl, techStack, features },
            { new: true }
        );

        return NextResponse.json({ success: true, data: updatedProject });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to update' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const adminKey = req.headers.get('x-admin-key');
        if (adminKey !== process.env.ADMIN_SECRET_KEY) {
            return NextResponse.json({ success: false, error: 'Unauthorized Access - Invalid Admin Key' }, { status: 401 });
        }

        // 2. Extract ID from JSON Body
        const body = await req.json();
        const { id } = body;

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
        
    } catch (error: any) {
        console.error("FATAL DELETE API ERROR:", error);
        return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}