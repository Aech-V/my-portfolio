import type { ProjectItem } from './content-types';
import { validateExternalUrl } from './web-address';

export function isProjectItem(value: unknown): value is ProjectItem {
    if (!value || typeof value !== 'object') return false;
    const item = value as Record<string, unknown>;
    return typeof item._id === 'string' && typeof item.name === 'string' && typeof item.description === 'string'
        && [item.category, item.liveUrl, item.githubUrl, item.documentationId, item.role, item.timeline, item.problem, item.lessons].every(v => v === undefined || typeof v === 'string')
        && [item.techStack, item.features, item.decisions, item.outcomes, item.additionalSourceUrls].every(v => v === undefined || (Array.isArray(v) && v.every(line => typeof line === 'string')))
        && (item.featured === undefined || typeof item.featured === 'boolean')
        && (item.featuredOrder === undefined || (typeof item.featuredOrder === 'number' && Number.isInteger(item.featuredOrder) && item.featuredOrder >= 0 && item.featuredOrder <= 999));
}
export function featuredProjects(projects: ProjectItem[]): ProjectItem[] {
    return projects.filter(project => project.featured === true).sort((a, b) =>
        (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999) || a.name.localeCompare(b.name) || a._id.localeCompare(b._id));
}
export function projectPath(project: Pick<ProjectItem, '_id'>): string {
    return `/projects/${encodeURIComponent(project._id)}`;
}
export function safePublicUrl(value: unknown): string | null {
    try { return validateExternalUrl(value) || null; } catch { return null; }
}
export function safeResumeUrl(value: string): string | null {
    // Local static files in public/ or an absolute HTTP(S) URL.
    if (/^\/(?!\/)[^\\?#]*\.pdf$/i.test(value) && !value.split('/').includes('..')) return value;
    return safePublicUrl(value);
}
export function contactUrl(email: string): string | null {
    return /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email) ? `mailto:${email}` : null;
}

