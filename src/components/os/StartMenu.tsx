'use client';

import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore, AppID } from '@/store/useOSStore';
import { Folder, FileText, Terminal, Settings, LogOut, RefreshCw } from 'lucide-react';

export default function StartMenu() {
    const menuRef = useRef<HTMLDivElement | null>(null);
    const { isStartOpen, toggleStartMenu, openApp, lock } = useOSStore();

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (isStartOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
                const target = e.target as HTMLElement;
                if (!target.closest('button')?.getAttribute('onClick')?.includes('toggleStartMenu')) {
                    toggleStartMenu();
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isStartOpen, toggleStartMenu]);

    const pinnedApps = [
        { id: 'explorer' as AppID, name: 'File Explorer', icon: <Folder className="h-6 w-6 text-yellow-500" /> },
        { id: 'notepad' as AppID, name: 'Biography', icon: <FileText className="h-6 w-6 text-blue-400" /> },
        { id: 'terminal' as AppID, name: 'Terminal', icon: <Terminal className="h-6 w-6 text-green-400" /> },
        { id: 'settings' as AppID, name: 'Settings', icon: <Settings className="h-6 w-6 text-gray-400" /> },
    ];

    return (
        <AnimatePresence>
            {isStartOpen && (
                <motion.div
                    ref={menuRef}
                    initial={{ y: 300, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 300, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 35 }}
                    className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 w-[95vw] sm:w-135 h-150 rounded-xl win11-glass-dark border border-white/10 shadow-2xl overflow-hidden flex flex-col justify-between p-6"
                >
                    {/* Search Bar */}
                    <div className="w-full">
                        <input
                            type="text"
                            placeholder="Search for apps, settings, and documents..."
                            className="w-full h-9 bg-black/30 border border-white/10 rounded-md px-4 text-xs font-normal text-white/90 placeholder-white/40 focus:outline-none focus:border-sky-500/50 focus:bg-black/50 transition-all"
                        />
                    </div>

                    {/* Pinned Icons Workspace Grid */}
                    <div className="flex-1 mt-6">
                        <div className="flex justify-between items-center px-2 mb-4">
                            <span className="text-xs font-semibold text-white/90">Pinned Apps</span>
                            <button className="text-[11px] text-white/50 hover:text-white transition-colors bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                All apps
                            </button>
                        </div>

                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-y-4">
                            {pinnedApps.map((app) => (
                                <button
                                    key={app.id}
                                    onClick={() => {
                                        openApp(app.id);
                                        toggleStartMenu();
                                    }}
                                    className="flex flex-col items-center justify-center p-2 rounded-lg border border-transparent hover:bg-white/5 hover:border-white/5 transition-all text-center gap-2 group"
                                >
                                    <div className="group-hover:scale-105 transition-transform">
                                        {app.icon}
                                    </div>
                                    <span className="text-[11px] text-white/80 truncate w-full tracking-wide">
                                        {app.name}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Project Highlights Section */}
                    <div className="flex-1 border-t border-white/5 pt-4">
                        <span className="text-xs font-semibold text-white/90 px-2 block mb-3">Recommended Work</span>
                        <div className="space-y-1">
                            <div
                                onClick={() => { openApp('explorer'); toggleStartMenu(); }}
                                className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer group transition-colors"
                            >
                                <div className="p-1.5 bg-sky-500/10 rounded text-sky-400">
                                    <Folder className="h-4 w-4" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-white/90 group-hover:text-sky-400 transition-colors">Featured Portfolio Projects</span>
                                    <span className="text-[10px] text-white/40">Recently compiled source galleries</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer User Profile & Power Toolbar Anchor */}
                    <div className="h-12 w-[calc(100%+3rem)] -mx-6 -mb-6 bg-black/20 border-t border-white/5 px-6 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                            <div className="h-7 w-7 rounded-full bg-linear-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-[10px] font-bold">
                                ME
                            </div>
                            <span className="font-medium text-white/95">Admin User</span>
                        </div>

                        <div className="flex items-center gap-3 text-white/70">
                            <button
                                onClick={lock}
                                title="Lock Environment"
                                className="p-1.5 rounded hover:bg-white/10 transition-colors"
                            >
                                <LogOut className="h-4 w-4" />
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                title="Restart UI"
                                className="p-1.5 rounded hover:bg-white/10 transition-colors"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                </motion.div>
            )}
        </AnimatePresence>
    );
}