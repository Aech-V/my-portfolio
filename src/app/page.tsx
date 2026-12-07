import PortfolioOS from '@/components/os/PortfolioOS';
import ProfileOverview from '@/components/portfolio/ProfileOverview';
import PublicPage from '@/components/portfolio/PublicPage';
export default function Home() {
    return <><PortfolioOS /><noscript><div className="fixed inset-0"><PublicPage><ProfileOverview /><p className="mt-8"><a href="/portfolio" className="text-sky-400 underline">Browse projects without JavaScript</a></p></PublicPage></div></noscript></>;
}
