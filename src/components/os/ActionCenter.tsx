'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore } from '@/store/useOSStore';
import { Wifi, WifiOff, Bluetooth, Moon, Sun, Monitor, Volume2, SunMedium, Settings, Battery, BatteryCharging } from 'lucide-react';

export default function ActionCenter() {
    const menuRef = useRef<HTMLDivElement | null>(null);
    const {
        isActionCenterOpen,
        toggleActionCenter,
        isDarkMode,
        toggleTheme,
        openApp,
        systemVolume,
        systemBrightness,
        setSystemVolume,
        setSystemBrightness,
        isOnline,
        batteryLevel,
        isCharging
    } = useOSStore();

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (isActionCenterOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
                const target = e.target as HTMLElement;
                if (!target.closest('button')?.getAttribute('onClick')?.includes('toggleActionCenter')) {
                    toggleActionCenter();
                }
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isActionCenterOpen, toggleActionCenter]);

    return (
        <AnimatePresence>
            {isActionCenterOpen && (
                <motion.div
                    ref={menuRef}
                    initial={{ y: 50, opacity: 0, scale: 0.97 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 50, opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
                    className="fixed bottom-14 right-2 sm:right-4 z-9999 w-90 rounded-xl win11-glass-dark border border-white/10 shadow-2xl p-5 flex flex-col gap-6 select-none"
                >
                    <div className="grid grid-cols-3 gap-3">

                        <div className="flex flex-col items-center gap-2">
                            <button
                                className={`w-full h-12 rounded-lg flex items-center justify-center border shadow-sm transition-colors cursor-default ${isOnline ? 'bg-sky-500 text-white border-sky-400/50' : 'bg-white/10 text-white/50 border-white/10'
                                    }`}
                            >
                                {isOnline ? <Wifi className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />}
                            </button>
                            <span className="text-[11px] text-white/80 font-medium">{isOnline ? 'Wi-Fi' : 'Offline'}</span>
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <button className="w-full h-12 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/10 transition-colors">
                                <Bluetooth className="h-5 w-5" />
                            </button>
                            <span className="text-[11px] text-white/80 font-medium">Bluetooth</span>
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <button
                                onClick={toggleTheme}
                                className={`w-full h-12 rounded-lg text-white flex items-center justify-center border transition-colors ${isDarkMode ? 'bg-sky-500 border-sky-400/50 hover:bg-sky-400' : 'bg-white/10 border-white/10 hover:bg-white/20 text-white'
                                    }`}
                            >
                                {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                            </button>
                            <span className="text-[11px] text-white/80 font-medium">Theme</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-5 bg-black/20 p-4 rounded-lg border border-white/5">
                        <div className="flex items-center gap-4">
                            <SunMedium className="h-5 w-5 text-white/70" />
                            <input
                                type="range"
                                min="20"
                                max="100"
                                value={systemBrightness}
                                onChange={(e) => setSystemBrightness(Number(e.target.value))}
                                className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-sky-400"
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <Volume2 className="h-5 w-5 text-white/70" />
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={systemVolume}
                                onChange={(e) => setSystemVolume(Number(e.target.value))}
                                className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-sky-400"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-white/70">
                        <div className="flex items-center gap-2 text-xs font-medium">
                            {isCharging ? <BatteryCharging className="h-4 w-4 text-green-400" /> : <Battery className="h-4 w-4" />}
                            <span>{batteryLevel !== null ? `${batteryLevel}%` : '100%'}</span>
                        </div>

                        <button
                            onClick={() => { openApp('settings'); toggleActionCenter(); }}
                            className="p-1.5 rounded hover:bg-white/10 transition-colors"
                        >
                            <Settings className="h-4 w-4" />
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}