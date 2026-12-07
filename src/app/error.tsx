'use client';
import PublicPage from '@/components/portfolio/PublicPage';
export default function ErrorPage({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
    return <PublicPage><section role="alert" className="space-y-5"><h1 className="text-2xl font-semibold">This page could not load</h1><p>Please try again. You can also return to the portfolio overview.</p><button onClick={() => unstable_retry()} className="rounded-lg border border-white/25 px-5 py-3">Try again</button><p><a href="/portfolio" className="text-sky-300 underline">Read the portfolio overview</a></p></section></PublicPage>;
}
