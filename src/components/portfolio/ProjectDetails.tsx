import type { ProjectItem } from '@/lib/content-types';
import { safePublicUrl } from '@/lib/project-content';

export default function ProjectDetails({ project }: { project: ProjectItem }) {
    const sections = [{ title: 'The problem', text: project.problem }, { title: 'Lessons learned', text: project.lessons }];
    const lists = [{ title: 'Key decisions', items: project.decisions }, { title: 'Outcomes', items: project.outcomes }, { title: 'Engineering features', items: project.features }];
    const links = [{ title: 'Live project', url: safePublicUrl(project.liveUrl) }, { title: 'Source code', url: safePublicUrl(project.githubUrl) }, ...(project.additionalSourceUrls ?? []).map((url, index) => ({ title: url.endsWith('/synced-backend') ? 'Backend source' : `Additional source ${index + 1}`, url: safePublicUrl(url) }))];
    return <div className="space-y-6 select-text">
        <header><h1 className="text-3xl font-semibold tracking-tight">{project.name}</h1><p className="mt-4 whitespace-pre-line text-sm leading-7 os-muted">{project.description}</p></header>
        {(project.role || project.timeline) && <dl className="flex flex-wrap gap-x-10 gap-y-4 text-sm">{project.role && <div><dt className="mb-1 os-muted">My role</dt><dd>{project.role}</dd></div>}{project.timeline && <div><dt className="mb-1 os-muted">Timeline</dt><dd>{project.timeline}</dd></div>}</dl>}
        {!!project.techStack?.length && <section><h2 className="mb-3 font-semibold">Built with</h2><ul className="flex flex-wrap gap-2">{project.techStack.map((tech, index) => <li key={index} className="rounded-md bg-sky-500/10 px-3 py-1 text-xs">{tech}</li>)}</ul></section>}
        {sections.slice(0, 1).map(section => section.text && <section key={section.title}><h2 className="mb-2 font-semibold">{section.title}</h2><p className="whitespace-pre-line text-sm leading-7 os-muted">{section.text}</p></section>)}
        {lists.map(section => !!section.items?.length && <section key={section.title}><h2 className="mb-2 font-semibold">{section.title}</h2><ul className="list-disc space-y-2 pl-5 text-sm leading-7 os-muted">{section.items.map((item, index) => <li key={index} className="whitespace-pre-line">{item}</li>)}</ul></section>)}
        {sections.slice(1).map(section => section.text && <section key={section.title}><h2 className="mb-2 font-semibold">{section.title}</h2><p className="whitespace-pre-line text-sm leading-7 os-muted">{section.text}</p></section>)}
        <nav aria-label="Project links" className="flex flex-wrap gap-3">{links.map(link => link.url && <a key={link.title} href={link.url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-current/20 px-4 py-2 text-sm hover:bg-sky-500/15 focus-visible:outline-2 focus-visible:outline-sky-400">{link.title} ↗</a>)}</nav>
    </div>;
}
