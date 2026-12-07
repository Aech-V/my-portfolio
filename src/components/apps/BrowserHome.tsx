'use client';

import { useState, useEffect } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { useClientReady } from '@/hooks/useClientReady';
import { resolveWebAddress } from '@/lib/web-address';
import { useOSStore } from '@/store/useOSStore';
import { FaGithub } from 'react-icons/fa';
import { usePageVisibility } from '@/hooks/useAppActivity';

export default function BrowserHome({ onNavigate, active = true }: { onNavigate?: (url: string) => void; active?: boolean }) {
    const pageVisible = usePageVisibility();
    const [time, setTime] = useState<Date | null>(null);
    const isMounted = useClientReady();
    const [searchInputValue, setSearchInputValue] = useState('');

    const isDarkMode = useOSStore(state => state.isDarkMode);

    useEffect(() => {
        if (!active || !pageVisible) return;
        const updateTime = () => setTime(new Date());
        const initialTimer = setTimeout(updateTime, 0);
        const timer = setInterval(() => setTime(new Date()), 60000);
        return () => { clearTimeout(initialTimer); clearInterval(timer); };
    }, [active, pageVisible]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchInputValue.trim()) return;

        // Redirect the frame to Google Search securely
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchInputValue.trim())}&igu=1`;
        if (onNavigate) onNavigate(searchUrl);
        else window.location.assign(resolveWebAddress(searchUrl, window.location.origin).url);
    };

    if (!isMounted) return <div className={`h-full min-h-80 w-full ${isDarkMode ? 'os-surface' : 'bg-gray-50'}`} />;

    return (
        <div className={`h-full w-full flex flex-col items-center p-4 font-sans transition-colors duration-500 overflow-y-auto ${isDarkMode ? 'os-surface text-white' : 'bg-gray-50 text-gray-900'
            }`}>

            <div className="my-auto flex w-full max-w-md shrink-0 flex-col items-center animate-in fade-in zoom-in-95 duration-700">

                <h1 className="text-7xl font-bold tracking-tighter mb-2">
                    {time?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </h1>
                <p className={`text-sm mb-10 font-medium tracking-wide uppercase text-[10px] ${isDarkMode ? 'os-muted' : 'os-muted'}`}>
                    Welcome to the Browser Hub
                </p>

                <form
                    onSubmit={handleSearchSubmit}
                    // THE FIX: Changed w-115 to w-full max-w-md to fit any phone screen perfectly
                    className={`flex items-center w-full max-w-md h-12 rounded-full px-5 mb-12 shadow-lg transition-all border ${isDarkMode
                            ? 'os-field os-border shadow-black/40 focus-within:border-sky-500/50 focus-within:ring-1 focus-within:ring-sky-500/30'
                            : 'bg-white border-gray-200 shadow-gray-200/50 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/20'
                        }`}
                >
                    <Search className={`h-4 w-4 mr-3 ${isDarkMode ? 'os-muted' : 'os-muted'}`} />
                    <input
                        aria-label="Search the web with Google" type="text"
                        placeholder="Search the web with Google..."
                        value={searchInputValue}
                        onChange={(e) => setSearchInputValue(e.target.value)}
                        className="min-w-0 bg-transparent flex-1 outline-none text-sm placeholder:text-[var(--os-muted)]"
                    />
                    {searchInputValue.trim() && (
                        <button aria-label="Search the web" type="submit" className="p-1 hover:bg-[var(--os-hover)] rounded-full os-accent animate-in fade-in scale-in duration-200">
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    )}
                </form>

                <div className="flex justify-center w-full">
                    <a
                        href="https://github.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-2.5 group cursor-pointer"
                    >
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center transition-all duration-300 ${isDarkMode
                                ? 'bg-[var(--os-hover)] border os-border group-hover:bg-[var(--os-hover)] group-hover:os-border group-hover:scale-105 shadow-md shadow-black/20'
                                : 'bg-white border border-gray-200 shadow-sm group-hover:shadow-md group-hover:scale-105 text-gray-800'
                            }`}>
                            <FaGithub className="h-5 w-5" />
                        </div>
                        <span className={`text-[11px] font-medium tracking-wide ${isDarkMode ? 'os-muted group-hover:os-text' : 'os-muted group-hover:text-gray-900'}`}>
                            GitHub
                        </span>
                    </a>
                </div>
            </div>
        </div>
    );
}
