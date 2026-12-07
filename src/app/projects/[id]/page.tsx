import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PublicPage from '@/components/portfolio/PublicPage';
import ProjectDetails from '@/components/portfolio/ProjectDetails';
import { getPublishedProject } from '@/lib/published-projects';
import { portfolioProfile as profile, profileName } from '@/lib/portfolio-profile';
import { projectPath, safePublicUrl } from '@/lib/project-content';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const result = await getPublishedProject(id);
    if (result.status !== 'found') return { title: result.status === 'missing' ? 'Project not found' : 'Project unavailable', robots: { index: false, follow: true } };
    const project = result.project;
    const description = project.description.slice(0, 200);
    return { title: project.name, description,
        ...(safePublicUrl(profile.siteUrl) ? { alternates: { canonical: new URL(projectPath(project), profile.siteUrl).href } } : {}),
        openGraph: { title: `${project.name} | ${profileName}`, description, type: 'article' },
        twitter: { card: 'summary', title: project.name, description },
    };
}
export default async function ProjectPage({ params }: Props) {
    const { id } = await params;
    const result = await getPublishedProject(id);
    if (result.status === 'missing') notFound();
    if (result.status === 'unavailable') return <PublicPage><h1 className="text-2xl font-semibold">Project temporarily unavailable</h1><p className="mt-4 text-sm text-slate-400">The published project could not be loaded. Please try again.</p><a href={`/projects/${encodeURIComponent(id)}`} className="mt-5 inline-block text-sky-400 underline">Reload project</a></PublicPage>;
    return <PublicPage><article className="max-w-3xl"><ProjectDetails project={result.project} /></article></PublicPage>;
}
