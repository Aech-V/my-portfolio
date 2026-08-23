'use client';

import { useState, useEffect } from 'react';
import { Search, Terminal, Cpu, Globe, ArrowRight } from 'lucide-react';
import { useOSStore } from '@/store/useOSStore';
import { FaGithub } from 'react-icons/fa';

export default function StartPage() {
    const [time, setTime] = useState(new Date());
    const [isMounted, setIsMounted] = useState(false);
    const [searchInputValue, setSearchInputValue] = useState('');

    const { isDarkMode, setBrowserUrl, openApp, closeApp } = useOSStore();

    useEffect(() => {
        setIsMounted(true);
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchInputValue.trim()) return;

        // Redirect the frame to Google Search securely
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchInputValue.trim())}&igu=1`;
        setBrowserUrl(searchUrl);
        window.location.href = searchUrl;
    };

    const handleAppDeepLink = (appId: 'terminal' | 'settings') => {
        closeApp('browser');
        setTimeout(() => {
            openApp(appId);
        }, 150);
    };

    if (!isMounted) return <div className={`h-screen w-screen ${isDarkMode ? 'bg-[#0a0a0a]' : 'bg-gray-50'}`} />;

    return (
        <div className={`h-screen w-screen flex flex-col items-center justify-center font-sans transition-colors duration-500 overflow-hidden ${isDarkMode ? 'bg-[#0a0a0a] text-white' : 'bg-gray-50 text-gray-900'
            }`}>

            <div className="flex flex-col items-center animate-in fade-in zoom-in-95 duration-700 select-none">

                <h1 className="text-7xl font-bold tracking-tighter mb-2">
                    {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </h1>
                <p className={`text-sm mb-10 font-medium tracking-wide uppercase text-[10px] ${isDarkMode ? 'text-white/40' : 'text-gray-400'}`}>
                    Welcome to the Browser Hub
                </p>

                <form
                    onSubmit={handleSearchSubmit}
                    // THE FIX: Changed w-115 to w-full max-w-md to fit any phone screen perfectly
                    className={`flex items-center w-full max-w-md h-12 rounded-full px-5 mb-12 shadow-lg transition-all border ${isDarkMode
                            ? 'bg-[#141414] border-white/10 shadow-black/40 focus-within:border-sky-500/50 focus-within:ring-1 focus-within:ring-sky-500/30'
                            : 'bg-white border-gray-200 shadow-gray-200/50 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/20'
                        }`}
                >
                    <Search className={`h-4 w-4 mr-3 ${isDarkMode ? 'text-white/30' : 'text-gray-400'}`} />
                    <input
                        type="text"
                        placeholder="Search the web with Google..."
                        value={searchInputValue}
                        onChange={(e) => setSearchInputValue(e.target.value)}
                        className="bg-transparent flex-1 outline-none text-xs text-white/90 placeholder-white/30"
                    />
                    {searchInputValue.trim() && (
                        <button type="submit" className="p-1 hover:bg-white/10 rounded-full text-sky-400 animate-in fade-in scale-in duration-200">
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
                                ? 'bg-white/5 border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 group-hover:scale-105 shadow-md shadow-black/20'
                                : 'bg-white border border-gray-200 shadow-sm group-hover:shadow-md group-hover:scale-105 text-gray-800'
                            }`}>
                            <FaGithub className="h-5 w-5" />
                        </div>
                        <span className={`text-[11px] font-medium tracking-wide ${isDarkMode ? 'text-white/60 group-hover:text-white' : 'text-gray-500 group-hover:text-gray-900'}`}>
                            GitHub
                        </span>
                    </a>
                </div>
            </div>
        </div>
    );
}