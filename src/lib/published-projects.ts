import 'server-only';
import { cache } from 'react';
import { connectToDatabase } from '@/lib/mongodb';
import { Project } from '@/models/Project';
import type { ProjectItem } from '@/lib/content-types';
import { isProjectItem } from '@/lib/project-content';
import { curatedProjects } from '@/data/curated-projects';

function publishedItem(record: Record<string, unknown>): ProjectItem {
    const item: Record<string, unknown> = { _id: String(record._id) };
    for (const key of ['name', 'category', 'description', 'liveUrl', 'githubUrl', 'techStack', 'features', 'documentationId', 'featured', 'featuredOrder', 'role', 'timeline', 'problem', 'decisions', 'outcomes', 'lessons', 'additionalSourceUrls']) {
        if (record[key] !== undefined) item[key] = record[key];
    }
    if (!isProjectItem(item)) throw new Error('Invalid published project.');
    return item;
}
// React cache deduplicates metadata/page reads within this request, not across edits.
export const getPublishedProject = cache(async (id: string): Promise<{ status: 'found'; project: ProjectItem } | { status: 'missing' } | { status: 'unavailable' }> => {
    const curated = curatedProjects.find(project => project._id === id);
    if (curated) return { status: 'found', project: curated };
    if (!/^[a-f\d]{24}$/i.test(id)) return { status: 'missing' };
    try {
        await connectToDatabase();
        const record = await Project.findById(id).lean();
        return record ? { status: 'found', project: publishedItem(record) } : { status: 'missing' };
    } catch { return { status: 'unavailable' }; }
});
export const getPublishedProjects = cache(async (): Promise<{ status: 'found'; projects: ProjectItem[] } | { status: 'unavailable' }> => {
    try {
        await connectToDatabase();
        const records = await Project.find({}).lean();
        return { status: 'found', projects: records.map(publishedItem) };
    } catch { return { status: 'unavailable' }; }
});
