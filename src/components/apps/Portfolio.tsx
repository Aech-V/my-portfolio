'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import ProfileOverview, { ProfileExperience } from '@/components/portfolio/ProfileOverview';
import ProjectCards from '@/components/portfolio/ProjectCards';
import { featuredProjects } from '@/lib/project-content';
import { portfolioProjects } from '@/data/curated-projects';
import { useContentStore } from '@/store/useContentStore';
import { useOSStore } from '@/store/useOSStore';

export default function Portfolio() {
    const projects = useContentStore(state => state.projects);
    const loading = useContentStore(state => state.loading.projects);
    const error = useContentStore(state => state.errors.projects);
    const load = useContentStore(state => state.load);
    const dark = useOSStore(state => state.isDarkMode);
    const openApp = useOSStore(state => state.openApp);
    useEffect(() => { void load('projects'); }, [load]);
    const featured = featuredProjects(portfolioProjects(projects));
    return <div data-focus-entry role="region" aria-label="About Victor and featured work" tabIndex={-1} className={`@container h-full overflow-y-auto p-5 select-text @min-[600px]:p-8 ${dark ? 'os-surface text-white' : 'bg-white text-slate-900'}`}>
        <ProfileOverview compact />
        <section className="mt-6 border-t border-current/10 pt-4"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Featured work</h2><button onClick={() => openApp('explorer')} className="rounded-md px-3 py-2 text-sm os-accent hover:bg-sky-500/10">Browse all projects →</button></div>
            {loading && <p role="status" className="mb-3 text-sm opacity-70">Checking for additional published projects…</p>}
            {error && <div role="alert" className="mb-4 rounded-lg border border-amber-500/30 p-4 text-sm"><p>Additional published projects could not be loaded.</p><button onClick={() => void load('projects', true)} className="mt-2 os-accent underline">Try again</button></div>}
            <ProjectCards projects={featured} newTab />
            {!loading && !error && featured.length === 0 && <p className="text-sm opacity-70">No featured projects published yet. Browse all projects in File Explorer.</p>}
        </section>
        <div className="mt-8 border-t border-current/10 pt-6"><ProfileExperience /></div>
        <Link href="/portfolio" target="_blank" rel="noopener noreferrer" className="mt-8 inline-block text-sm os-accent underline">Open the shareable portfolio overview ↗</Link>
    </div>;
}
