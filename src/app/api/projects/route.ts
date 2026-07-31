import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Project } from '@/models/project';

export async function GET() {
    try {
        await connectToDatabase();
        const projects = await Project.find({}).sort({ createdAt: -1 }).lean();

        return NextResponse.json({ success: true, data: projects });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'Failed to fetch projects' },
            { status: 500 }
        );
    }
}