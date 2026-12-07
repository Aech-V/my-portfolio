import Link from 'next/link';
import PublicPage from '@/components/portfolio/PublicPage';
export default function ProjectNotFound() {
    return <PublicPage><h1 className="text-2xl font-semibold">Project not found</h1><p className="mt-4 text-sm text-slate-400">This project link is invalid or the project is no longer published.</p><Link href="/portfolio" className="mt-5 inline-block text-sky-400 underline">Browse published work</Link></PublicPage>;
}
