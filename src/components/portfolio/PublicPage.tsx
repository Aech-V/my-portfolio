import Link from 'next/link';
import { profileName } from '@/lib/portfolio-profile';

export default function PublicPage({ children }: { children: React.ReactNode }) {
    return <main data-theme="dark" className="os-theme h-dvh overflow-y-auto overscroll-contain os-surface px-5 py-8 text-slate-100 select-text sm:px-10 sm:py-12">
        <div className="mx-auto max-w-4xl"><nav aria-label="Portfolio navigation" className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b os-border pb-5 text-sm"><Link href="/portfolio" className="font-medium hover:os-accent">{profileName}</Link><Link href="/" className="rounded-lg border os-border px-4 py-2 hover:bg-[var(--os-hover)]">Explore the portfolio OS →</Link></nav>{children}</div>
    </main>;
}
