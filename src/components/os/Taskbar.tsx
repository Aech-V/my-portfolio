'use client';

import { useState, useEffect } from 'react';
import { useOSStore, AppID } from '@/store/useOSStore';
import { motion } from 'framer-motion';
import { Folder, Notebook, Terminal as TermIcon, Settings as SettingsIcon, Wifi, WifiOff, Volume2, Battery, BatteryCharging, Globe } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

export default function Taskbar() {
    const {
        windows,
        activeAppOrder,
        openApp,
        focusApp,
        minimizeApp,
        toggleStartMenu,
        toggleActionCenter,
        isStartOpen,
        isActionCenterOpen,
        isOnline,
        isCharging
    } = useOSStore();

    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        setTime(new Date());
        const timer = setInterval(() => setTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    const appIcons: Record<Exclude<AppID, 'startMenu' | 'actionCenter'>, { icon: React.ReactNode; color: string }> = {
        explorer: { icon: <Folder className="h-5 w-5" />, color: 'text-yellow-500' },
        browser: { icon: <Globe className="h-5 w-5" />, color: 'text-blue-500' },
        githubViewer: { icon: <FaGithub className="h-5 w-5" />, color: 'text-white' },
        notepad: { icon: <Notebook className="h-5 w-5" />, color: 'text-sky-400' },
        terminal: { icon: <TermIcon className="h-5 w-5" />, color: 'text-green-400' },
        settings: { icon: <SettingsIcon className="h-5 w-5" />, color: 'text-gray-400' },
    };

    const handleAppClick = (id: Exclude<AppID, 'startMenu' | 'actionCenter'>) => {
        const app = windows[id];
        if (!app.isOpen) {
            openApp(id);
        } else if (app.isMinimized || activeAppOrder[activeAppOrder.length - 1] !== id) {
            focusApp(id);
        } else {
            minimizeApp(id);
        }
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 z-9998 h-12 w-full win11-glass-dark flex items-center justify-between px-3 select-none">

            <div className="w-32 hidden md:block" />

            {/* Core App Dock */}
            <div className="flex flex-1 justify-center items-center gap-1.5 h-full">
                {/* Start Button */}
                <button
                    onClick={toggleStartMenu}
                    className={`flex h-10 w-10 items-center justify-center rounded transition-colors hover:bg-white/10 active:scale-90 ${isStartOpen ? 'bg-white/10' : ''}`}
                >
                    <svg className="h-5 w-5 text-sky-400" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M0 0h11.2v11.2H0zm12.8 0H24v11.2H12.8zM0 12.8h11.2V24H0zm12.8 0H24V24H12.8z" />
                    </svg>
                </button>

                {(Object.keys(appIcons) as Array<keyof typeof appIcons>).map((id) => {
                    const app = windows[id];
                    if (!app) return null;
                    const isActive = app.isOpen;
                    const isFocused = activeAppOrder[activeAppOrder.length - 1] === id && !app.isMinimized;

                    return (
                        <div key={id} className="relative flex flex-col items-center justify-center h-full group">
                            <button
                                onClick={() => handleAppClick(id)}
                                className={`flex h-10 w-10 items-center justify-center rounded transition-all duration-200 hover:bg-white/10 active:scale-90 ${isFocused ? 'bg-white/5' : ''
                                    } ${appIcons[id].color}`}
                            >
                                {appIcons[id].icon}
                            </button>

                            {isActive && (
                                <motion.div
                                    layoutId={`taskbar-pill-${id}`}
                                    className="absolute bottom-0.5 h-0.5 rounded-full bg-sky-400"
                                    animate={{
                                        width: isFocused ? '16px' : '6px',
                                        opacity: app.isMinimized ? 0.4 : 1
                                    }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="flex items-center gap-1 h-full min-w-32 justify-end text-xs font-normal">
                <button
                    onClick={toggleActionCenter}
                    className={`flex items-center gap-2 h-9 px-2.5 rounded transition-colors hover:bg-white/10 ${isActionCenterOpen ? 'bg-white/10' : ''}`}
                >
                    <div className="flex items-center gap-1.5 text-white/90">
                        {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                        <Volume2 className="h-3.5 w-3.5" />
                        {isCharging ? <BatteryCharging className="h-3.5 w-3.5 text-green-400" /> : <Battery className="h-3.5 w-3.5" />}
                    </div>
                </button>

                {time && (
                    <div className="flex flex-col items-center justify-center h-9 px-2 rounded cursor-default text-right text-white/95 hover:bg-white/10 transition-colors">
                        <span>{time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
                        <span className="text-[10px] text-white/60 tracking-tight">
                            {time.toLocaleDateString('en-US', { year: 'numeric', month: 'numeric', day: 'numeric' })}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}