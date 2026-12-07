'use client';
import { useShallow } from 'zustand/react/shallow';

import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore } from '@/store/useOSStore';
import { Wifi, WifiOff, Bluetooth, Moon, Sun, Volume2, SunMedium, Settings, Battery, BatteryCharging } from 'lucide-react';
import { restoreFocus } from '@/lib/focus';
import { useMotionPreference } from '@/hooks/useMotionPreference';

export default function ActionCenter() {
    const motionReduced = useMotionPreference();
    const menuRef = useRef<HTMLDivElement | null>(null);
    const { isActionCenterOpen, setActionCenterOpen, isDarkMode, toggleTheme, systemVolume, systemBrightness, setSystemVolume, setSystemBrightness, isOnline, batteryLevel, isCharging, reduceMotion, setReduceMotion, resetDisplay } = useOSStore(useShallow(state => ({ isActionCenterOpen: state.isActionCenterOpen, setActionCenterOpen: state.setActionCenterOpen, isDarkMode: state.isDarkMode, toggleTheme: state.toggleTheme, systemVolume: state.systemVolume, systemBrightness: state.systemBrightness, setSystemVolume: state.setSystemVolume, setSystemBrightness: state.setSystemBrightness, isOnline: state.isOnline, batteryLevel: state.batteryLevel, isCharging: state.isCharging, reduceMotion: state.reduceMotion, setReduceMotion: state.setReduceMotion, resetDisplay: state.resetDisplay })));

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (isActionCenterOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
                const target = e.target as HTMLElement;
                if (!target.closest('[data-menu-trigger]')) {
                    setActionCenterOpen(false);
                }
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isActionCenterOpen, setActionCenterOpen]);

    useEffect(() => {
        if (!isActionCenterOpen) return;
        const trigger = document.querySelector<HTMLElement>('[data-menu-trigger="action"]');
        const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setActionCenterOpen(false); restoreFocus(trigger); } };
        const panel = menuRef.current;
        const frame = requestAnimationFrame(() => panel?.querySelector<HTMLElement>('button:not(:disabled),input:not(:disabled)')?.focus());
        document.addEventListener('keydown', onEscape);
        return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', onEscape); if (panel?.contains(document.activeElement)) restoreFocus(trigger); };
    }, [isActionCenterOpen, setActionCenterOpen]);

    return (
        <AnimatePresence>
            {isActionCenterOpen && (
                <motion.div
                    ref={menuRef} role="region" aria-label="Quick settings"
                    initial={{ y: 50, opacity: 0, scale: 0.97 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 50, opacity: 0, scale: 0.97 }}
                    transition={{ duration: motionReduced ? 0 : 0.2, ease: [0.25, 1, 0.5, 1] }}
                    className="fixed bottom-14 right-2 sm:right-4 z-9999 max-h-[calc(100dvh-72px)] w-[min(360px,95vw)] overflow-y-auto rounded-xl win11-glass-dark border os-border shadow-2xl p-5 flex flex-col gap-5 select-none"
                >
                    <div className="grid grid-cols-3 gap-3">

                        <div className="flex flex-col items-center gap-2">
                            <div aria-label={isOnline ? 'Network online' : 'Network offline'}
                                className={`w-full h-12 rounded-lg flex items-center justify-center border shadow-sm transition-colors cursor-default ${isOnline ? 'bg-sky-700 text-white border-sky-400/50' : 'bg-[var(--os-hover)] os-muted os-border'
                                    }`}
                            >
                                {isOnline ? <Wifi className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />}
                            </div>
                            <span className="text-[11px] os-muted font-medium">{isOnline ? 'Online' : 'Offline'}</span>
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <button disabled aria-label="Bluetooth unavailable" title="Bluetooth device settings are unavailable in this portfolio" className="w-full h-12 rounded-lg bg-[var(--os-hover)] os-muted flex items-center justify-center border os-border cursor-not-allowed">
                                <Bluetooth className="h-5 w-5" />
                            </button>
                            <span className="text-[11px] os-muted font-medium">Bluetooth</span>
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <button
                                aria-label="Toggle appearance theme" aria-pressed={isDarkMode}
                                onClick={toggleTheme}
                                className={`w-full h-12 rounded-lg flex items-center justify-center border transition-colors ${isDarkMode ? 'bg-sky-700 text-white border-sky-400/50 hover:bg-sky-800' : 'bg-[var(--os-hover)] os-border hover:bg-[var(--os-hover)] os-text'
                                    }`}
                            >
                                {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                            </button>
                            <span className="text-[11px] os-muted font-medium">Appearance</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-5 bg-black/20 p-4 rounded-lg border os-border">
                        <div className="flex items-center gap-4">
                            <SunMedium className="h-5 w-5 os-muted" />
                            <input
                                type="range"
                                aria-label="Portfolio brightness"
                                min="20"
                                max="100"
                                value={systemBrightness}
                                onChange={(e) => setSystemBrightness(Number(e.target.value))}
                                className="w-full h-1.5 bg-white/20 rounded-lg appearance-none disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer accent-sky-400"
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <Volume2 className="h-5 w-5 os-muted" />
                            <input
                                type="range"
                                aria-label="Volume unavailable" disabled title="This portfolio does not control device volume"
                                min="0"
                                max="100"
                                value={systemVolume}
                                onChange={(e) => setSystemVolume(Number(e.target.value))}
                                className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-not-allowed opacity-40 accent-sky-400"
                            />
                        </div>
                    </div>

                    <div className="space-y-3 text-sm"><label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={reduceMotion} onChange={event => setReduceMotion(event.target.checked)} />Reduce motion</label><p className="text-xs os-muted">Your system’s reduced-motion preference is also respected.</p><button onClick={resetDisplay} className="min-h-11 w-full rounded-lg border os-border px-3 py-2">Reset brightness to 100%</button></div>
                    <div className="flex items-center justify-between pt-2 border-t os-border os-muted">
                        <div className="flex items-center gap-2 text-xs font-medium">
                            {isCharging ? <BatteryCharging className="h-4 w-4 text-green-400" /> : <Battery className="h-4 w-4" />}
                            <span>{batteryLevel !== null ? `${batteryLevel}%` : 'Battery unavailable'}</span>
                        </div>

                        <button
                            disabled aria-label="Settings unavailable" title="Settings app is not available yet"
                            className="p-1.5 rounded hover:bg-[var(--os-hover)] transition-colors"
                        >
                            <Settings className="h-4 w-4" />
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
