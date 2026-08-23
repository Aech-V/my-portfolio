'use client';

import { useState, useEffect } from 'react';
import { useOSStore, AppID } from '@/store/useOSStore';
import { Wifi, Battery, BatteryCharging, Search, Folder, Notebook, Globe, ChevronLeft, Circle, Square } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import FileExplorer from '@/components/apps/FileExplorer';
import Notepad from '@/components/apps/Notepad';
import Browser from '@/components/apps/Browser';
import GithubViewer from '@/components/apps/GithubViewer';

export default function MobileEnvironment() {
    const {
        windows, activeAppOrder, openApp, closeApp, minimizeApp,
        isOnline, batteryLevel, isCharging, isDarkMode, setBrowserUrl
    } = useOSStore();

    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        setTime(new Date());
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Identify which app is currently open and focused
    const activeAppId = activeAppOrder.length > 0 ? activeAppOrder[activeAppOrder.length - 1] : null;
    const activeApp = activeAppId ? windows[activeAppId] : null;
    const isAppOpen = activeApp && activeApp.isOpen && !activeApp.isMinimized;

    // --- THE FIX: HARDWARE BACK BUTTON INTERCEPTOR ---
    useEffect(() => {
        // 1. When an app opens, push a dummy state to the Android browser history
        if (isAppOpen) {
            window.history.pushState({ appOpen: true }, '');
        }

        // 2. Listen for the native Android/iOS back button or swipe
        const handlePopState = (e: PopStateEvent) => {
            if (activeAppId) {
                // Intercept the back button and minimize the app instead of leaving the website
                minimizeApp(activeAppId);
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [isAppOpen, activeAppId, minimizeApp]);

    // Helper to keep history clean when closing via UI buttons
    const handleUIBack = () => {
        if (!activeAppId) return;
        if (window.history.state?.appOpen) {
            window.history.back(); // Triggers the popstate listener naturally
        } else {
            minimizeApp(activeAppId);
        }
    };

    const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const query = formData.get('searchQuery')?.toString();
        if (query) {
            setBrowserUrl(`https://www.google.com/search?q=${encodeURIComponent(query)}&igu=1`);
            openApp('browser');
        }
    };

    const renderActiveApp = () => {
        switch (activeAppId) {
            case 'explorer': return <FileExplorer />;
            case 'notepad': return <Notepad />;
            case 'browser': return <Browser />;
            case 'githubViewer': return <GithubViewer />;
            default: return null;
        }
    };

    return (
        <div className={`flex flex-col h-full w-full overflow-hidden ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>

            {/* Top Status Bar */}
            <div className="flex items-center justify-between px-4 h-7 text-[10px] font-medium z-50 bg-black/20 backdrop-blur-md shrink-0">
                <span>{time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                <div className="flex items-center gap-2">
                    <Wifi className="h-3 w-3" />
                    <div className="flex items-center gap-0.5">
                        {batteryLevel !== null ? `${batteryLevel}%` : '100%'}
                        {isCharging ? <BatteryCharging className="h-3.5 w-3.5 text-green-400" /> : <Battery className="h-3.5 w-3.5" />}
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 relative overflow-hidden">
                {isAppOpen ? (
                    /* Fullscreen App Wrapper */
                    <div className="absolute inset-0 bg-[#1e1e1e] flex flex-col animate-in slide-in-from-bottom-4 duration-300">
                        {/* Android App Header */}
                        <div className="flex items-center h-12 px-2 bg-[#202020] border-b border-white/5 shrink-0">
                            <button onClick={handleUIBack} className="p-2 hover:bg-white/10 rounded-full">
                                <ChevronLeft className="h-5 w-5" />
                            </button>
                            <span className="ml-2 font-medium text-sm capitalize">{activeApp?.title.split('-')[0]}</span>
                        </div>
                        {/* App Component */}
                        <div className="flex-1 overflow-hidden">
                            {renderActiveApp()}
                        </div>
                    </div>
                ) : (
                    /* Android Home Screen */
                    <div className="flex flex-col h-full p-6 animate-in fade-in duration-300">
                        {/* Clock Widget */}
                        <div className="mt-12 mb-8 text-center text-shadow-md">
                            <h1 className="text-6xl font-light tracking-tighter">
                                {time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '00:00'}
                            </h1>
                            <p className="text-sm font-medium mt-2 opacity-80">
                                {time ? time.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' }) : ''}
                            </p>
                        </div>

                        {/* Google Search Pill */}
                        <form onSubmit={handleSearchSubmit} className="flex items-center bg-white/20 backdrop-blur-md border border-white/20 h-12 rounded-full px-4 mb-10 shadow-lg">
                            <Search className="h-5 w-5 opacity-70" />
                            <input
                                name="searchQuery"
                                type="text"
                                placeholder="Search..."
                                className="bg-transparent border-none outline-none flex-1 ml-3 text-white placeholder-white/60"
                            />
                        </form>

                        {/* App Grid */}
                        <div className="grid grid-cols-4 gap-y-8 gap-x-4 mt-auto mb-10">
                            <button onClick={() => openApp('explorer')} className="flex flex-col items-center gap-2">
                                <div className="h-14 w-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-lg active:scale-95 transition-transform">
                                    <Folder className="h-7 w-7 text-yellow-400 fill-yellow-400/20" />
                                </div>
                                <span className="text-[10px] font-medium text-shadow">Files</span>
                            </button>
                            <button onClick={() => openApp('browser')} className="flex flex-col items-center gap-2">
                                <div className="h-14 w-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-lg active:scale-95 transition-transform">
                                    <Globe className="h-7 w-7 text-blue-400" />
                                </div>
                                <span className="text-[10px] font-medium text-shadow">Browser</span>
                            </button>
                            <button onClick={() => openApp('notepad')} className="flex flex-col items-center gap-2">
                                <div className="h-14 w-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-lg active:scale-95 transition-transform">
                                    <Notebook className="h-7 w-7 text-sky-400" />
                                </div>
                                <span className="text-[10px] font-medium text-shadow">Notes</span>
                            </button>
                            <button onClick={() => openApp('githubViewer')} className="flex flex-col items-center gap-2">
                                <div className="h-14 w-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-lg active:scale-95 transition-transform">
                                    <FaGithub className="h-7 w-7 text-white" />
                                </div>
                                <span className="text-[10px] font-medium text-shadow">GitHub</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Navigation Dock */}
            <div className="flex items-center justify-around h-12 bg-black/40 backdrop-blur-xl shrink-0 px-8 z-50">
                <button onClick={() => {
                    if (activeAppId) closeApp(activeAppId);
                    if (window.history.state?.appOpen) window.history.back();
                }} className="p-2 opacity-70 hover:opacity-100 active:scale-90 transition-all">
                    <Square className="h-5 w-5" />
                </button>
                <button onClick={handleUIBack} className="p-2 opacity-70 hover:opacity-100 active:scale-90 transition-all">
                    <Circle className="h-6 w-6" />
                </button>
                <button onClick={handleUIBack} className="p-2 opacity-70 hover:opacity-100 active:scale-90 transition-all">
                    <ChevronLeft className="h-6 w-6" />
                </button>
            </div>
        </div>
    );
}