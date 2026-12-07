import Link from 'next/link';
import type { ProjectItem } from '@/lib/content-types';
import { projectPath } from '@/lib/project-content';

export default function ProjectCards({ projects, newTab = false }: { projects: ProjectItem[]; newTab?: boolean }) {
    return <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-3">{projects.map(project => <Link key={project._id} href={projectPath(project)} target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined} className="group min-w-0 rounded-xl border border-current/10 p-5 transition-colors hover:border-sky-400/50 hover:bg-sky-500/5 focus-visible:outline-2 focus-visible:outline-sky-400">
        <h3 className="font-semibold group-hover:os-accent">{project.name} <span aria-hidden="true">↗</span></h3>
        {project.role && <p className="mt-1 text-xs os-accent">{project.role}</p>}
        <p className="mt-3 line-clamp-3 text-sm leading-6 os-muted">{project.description}</p>
        {!!project.techStack?.length && <p className="mt-3 text-xs os-muted">{project.techStack.join(' · ')}</p>}
    </Link>)}</div>;
}
