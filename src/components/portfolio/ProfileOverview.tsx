import { portfolioProfile as profile, profileName, profileInitials } from '@/lib/portfolio-profile';
import { contactUrl, safePublicUrl, safeResumeUrl } from '@/lib/project-content';

export function ProfileExperience() {
    return <div className="space-y-8"><section><h2 className="mb-3 text-lg font-semibold">Software project experience</h2><p className="text-sm leading-6 os-muted">Hands-on full-stack development across Synced, Bug Tracker, Baseline, and this portfolio OS. Explore the case studies for my role, architecture decisions, and implemented features.</p></section>{profile.experience.length > 0 && <section><h2 className="mb-3 text-lg font-semibold">Professional experience</h2><div className="space-y-5">{profile.experience.map((entry, index) => <article key={index}><h3 className="font-medium">{entry.title} · {entry.organization}</h3>{entry.period && <p className="mt-1 text-xs os-muted">{entry.period}</p>}<p className="mt-1 whitespace-pre-line text-sm leading-6 os-muted">{entry.summary}</p></article>)}</div></section>}<section><h2 className="mb-3 text-lg font-semibold">Education and training</h2><div className="space-y-4">{profile.education.map(entry=><article key={entry.title}><h3 className="font-medium">{entry.title}</h3><p className="mt-1 text-sm os-muted">{entry.organization}</p><p className="mt-1 text-xs os-muted">{entry.period}</p>{entry.summary && <p className="mt-2 text-sm leading-6 os-muted">{entry.summary}</p>}</article>)}</div></section></div>;
}
export default function ProfileOverview({ compact = false }: { compact?: boolean }) {
    const links = [
        { label: 'Email me', url: contactUrl(profile.email) },
        { label: 'Download résumé', url: safeResumeUrl(profile.resumeUrl) },
        { label: 'GitHub', url: safePublicUrl(profile.githubUrl) },
        { label: 'LinkedIn', url: safePublicUrl(profile.linkedinUrl) },
    ].filter(link => link.url);
    return <section className={compact ? 'space-y-4' : 'space-y-6'}>
        <div className="flex items-center gap-4">
            <div aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-xl font-semibold os-accent">{profileInitials}</div>
            <div className="min-w-0"><p className="mb-1 text-xs uppercase tracking-[0.2em] os-muted">Welcome to my workspace</p><h1 className="text-2xl font-semibold tracking-tight">{profileName}</h1>{profile.role && <p className="mt-1 os-accent">{profile.role}</p>}</div>
        </div>
        <p className={`max-w-2xl whitespace-pre-line text-sm os-muted ${compact ? 'leading-6' : 'leading-7'}`}>{profile.introduction || 'Explore projects and their engineering details in this interactive portfolio.'}</p>
        <p className="text-sm leading-6 os-muted">{profile.location} · {profile.availability}</p>
        {links.length > 0 && <nav aria-label="Contact and professional profiles" className="flex flex-wrap gap-2">{links.map(link => <a key={link.label} href={link.url!} download={link.label==='Download résumé' ? 'Odekunbi-Victor-Resume.pdf' : undefined} target={link.url!.startsWith('mailto:') || link.label==='Download résumé' ? undefined : '_blank'} rel="noopener noreferrer" className="rounded-lg border border-current/20 px-4 py-2 text-sm hover:bg-sky-500/15 focus-visible:outline-2 focus-visible:outline-sky-400">{link.label}{link.label==='Download résumé'?' ↓':' ↗'}</a>)}</nav>}
        {profile.skills.length > 0 && <section><h2 className="mb-3 text-lg font-semibold">Skills</h2><ul className="flex flex-wrap gap-2">{profile.skills.map(skill => <li key={skill} className="rounded-md bg-sky-500/10 px-3 py-1 text-sm">{skill}</li>)}</ul></section>}
        {!compact && <section><h2 className="mb-3 text-lg font-semibold">Technical toolkit</h2><dl className="grid gap-4 sm:grid-cols-2">{profile.skillGroups.map(group=><div key={group.title}><dt className="font-medium">{group.title}</dt><dd className="mt-1 text-sm leading-6 os-muted">{group.skills.join(' · ')}</dd></div>)}</dl></section>}
        {!compact && <ProfileExperience />}
    </section>;
}
