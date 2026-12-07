import type { Metadata } from 'next';
import { Suspense } from 'react';
import PublicPage from '@/components/portfolio/PublicPage';
import ProfileOverview from '@/components/portfolio/ProfileOverview';
import ProjectCards from '@/components/portfolio/ProjectCards';
import { getPublishedProjects } from '@/lib/published-projects';
import { featuredProjects, safePublicUrl } from '@/lib/project-content';
import { portfolioProfile as profile, profileName } from '@/lib/portfolio-profile';
import { curatedProjects, portfolioProjects } from '@/data/curated-projects';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Work and experience', description: profile.introduction,
        ...(safePublicUrl(profile.siteUrl) ? { alternates: { canonical: new URL('/portfolio', profile.siteUrl).href } } : {}),
        openGraph: { title: `${profileName} — Work and experience`, description: profile.introduction, type: 'website' },
};
async function AdditionalProjects() {
    const result = await getPublishedProjects();
    if (result.status === 'unavailable') return <p role="status" className="mt-8 text-sm text-slate-400">Additional published work is temporarily unavailable. <a href="/portfolio" className="text-sky-400 underline">Try again</a></p>;
    const projects = portfolioProjects(result.projects).filter(project => !curatedProjects.some(curated => curated._id === project._id));
    const featured = featuredProjects(projects);
    const other = projects.filter(project => !project.featured);
    return <>{featured.length > 0 && <section className="mt-10"><h2 className="mb-5 text-xl font-semibold">More featured work</h2><ProjectCards projects={featured} /></section>}{other.length > 0 && <section className="mt-10"><h2 className="mb-5 text-xl font-semibold">More projects</h2><ProjectCards projects={other} /></section>}</>;
}
export default function PortfolioPage() {
    return <PublicPage><ProfileOverview />
        <section className="mt-10 border-t border-white/10 pt-8"><h2 className="mb-5 text-xl font-semibold">Featured work</h2>
            <ProjectCards projects={featuredProjects(curatedProjects)} />
        </section>
        <Suspense fallback={<p role="status" className="mt-8 text-sm text-slate-400">Checking for additional published work…</p>}><AdditionalProjects /></Suspense>
    </PublicPage>;
}
