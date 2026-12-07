'use client';
import { useShallow } from 'zustand/react/shallow';

import { useState, useEffect, useRef } from 'react';
import { appRegistry, AppID } from '@/lib/app-registry';
import { AppIcon } from './AppIcon';
import { useOSStore } from '@/store/useOSStore';
import { motion } from 'framer-motion';
import { Wifi, WifiOff, Volume2, Battery, BatteryCharging } from 'lucide-react';
import { restoreFocus } from '@/lib/focus';
import { useMotionPreference } from '@/hooks/useMotionPreference';


export default function Taskbar() {
    const reduceMotion = useMotionPreference();
    const { windows, focusedAppId, openApp, focusApp, minimizeApp, setStartMenuOpen, setActionCenterOpen, isStartOpen, isActionCenterOpen, isOnline, isCharging, closeApp, restoreApp, snapApp, toggleDesktop } = useOSStore(useShallow(state => ({ windows: state.windows, focusedAppId: state.focusedAppId, openApp: state.openApp, focusApp: state.focusApp, minimizeApp: state.minimizeApp, setStartMenuOpen: state.setStartMenuOpen, setActionCenterOpen: state.setActionCenterOpen, isStartOpen: state.isStartOpen, isActionCenterOpen: state.isActionCenterOpen, isOnline: state.isOnline, isCharging: state.isCharging, closeApp: state.closeApp, restoreApp: state.restoreApp, snapApp: state.snapApp, toggleDesktop: state.toggleDesktop })));

    const [time, setTime] = useState<Date | null>(null);
    const [preview, setPreview] = useState<AppID | null>(null);
    const dockRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!preview) return;
        const outside = (event: PointerEvent) => { if (!dockRef.current?.contains(event.target as Node)) setPreview(null); };
        const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { restoreFocus(document.querySelector<HTMLElement>(`[data-taskbar-app="${preview}"]`)); setPreview(null); } };
        document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
        return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
    }, [preview]);

    useEffect(() => {
        const initialTimer = setTimeout(() => setTime(new Date()), 0);
        const timer = setInterval(() => setTime(new Date()), 60000);
        return () => { clearTimeout(initialTimer); clearInterval(timer); };
    }, []);

    const handleAppClick = (id: AppID) => {
        setPreview(null);
        const app = windows[id];
        if (!app.isOpen) {
            openApp(id);
        } else if (app.isMinimized || focusedAppId !== id) {
            focusApp(id);
        } else {
            minimizeApp(id);
        }
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 z-9998 h-12 w-full win11-glass-dark flex items-center justify-between px-3 select-none">

            <div className="w-32 hidden md:block" />

            {/* Core App Dock */}
            <div ref={dockRef} className="flex flex-1 justify-center items-center gap-1.5 h-full">
                {/* Start Button */}
                <button
                    aria-label="Start" aria-expanded={isStartOpen} data-menu-trigger="start" onClick={() => setStartMenuOpen(!isStartOpen)}
                    className={`flex h-10 w-10 items-center justify-center rounded transition-colors hover:bg-[var(--os-hover)] active:scale-90 ${isStartOpen ? 'bg-[var(--os-hover)]' : ''}`}
                >
                    <svg className="h-5 w-5 os-accent" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M0 0h11.2v11.2H0zm12.8 0H24v11.2H12.8zM0 12.8h11.2V24H0zm12.8 0H24V24H12.8z" />
                    </svg>
                </button>

                {appRegistry.map((entry) => {
                    const id = entry.id;
                    const app = windows[id];
                    if (!app) return null;
                    const isActive = app.isOpen;
                    const isFocused = focusedAppId === id && !app.isMinimized;

                    return (
                        <div key={id} onMouseEnter={() => { if (app.isOpen) setPreview(id); }} onMouseLeave={() => setPreview(null)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setPreview(null); }} className="relative flex flex-col items-center justify-center h-full group">
                            <button
                                data-taskbar-app={id} aria-label={entry.name} aria-pressed={isFocused} aria-expanded={preview === id && app.isOpen} onClick={() => handleAppClick(id)}
                                title={entry.name} onFocus={() => { if (app.isOpen) setPreview(id); }} onContextMenu={event => { event.preventDefault(); event.stopPropagation(); if (app.isOpen) setPreview(id); }}
                                className={`flex h-10 w-10 items-center justify-center rounded transition-all duration-200 hover:bg-[var(--os-hover)] active:scale-90 ${isFocused ? 'bg-[var(--os-hover)]' : ''
                                    } ${entry.color}`}
                            >
                                <AppIcon id={id} className="h-5 w-5" />
                            </button>

                            {preview === id && app.isOpen && <div role="region" aria-label={`${entry.name} window actions`} className="absolute bottom-12 left-1/2 w-60 -translate-x-1/2 rounded-xl border os-border os-panel p-3 os-text shadow-2xl">
                                <div className="flex items-center gap-2"><AppIcon id={id} className="h-4 w-4 shrink-0" /><span className="min-w-0 flex-1 truncate text-xs">{app.title}</span><button aria-label={`Close ${app.title} from taskbar`} onClick={() => { closeApp(id); setPreview(null); }} className="rounded px-2 py-1 hover:bg-red-600">×</button></div>
                                <p className="my-2 text-[10px] os-muted">{app.isMinimized ? 'Minimized' : app.isMaximized ? 'Maximized' : app.snap ? `Snapped ${app.snap}` : 'Open'}</p>
                                <button onClick={() => { focusApp(id); setPreview(null); }} className="w-full rounded bg-[var(--os-hover)] py-2 text-xs hover:bg-[var(--os-hover)]">Switch to window</button>
                                <div className="mt-2 flex gap-2 text-[10px]"><button onClick={() => { minimizeApp(id); setPreview(null); }} className="flex-1 rounded p-2 hover:bg-[var(--os-hover)]">Minimize</button><button onClick={() => { restoreApp(id); setPreview(null); }} className="flex-1 rounded p-2 hover:bg-[var(--os-hover)]">Restore</button><button onClick={() => { snapApp(id, 'left'); setPreview(null); }} className="flex-1 rounded p-2 hover:bg-[var(--os-hover)]">Snap left</button></div>
                            </div>}

                            {isActive && (
                                <motion.div
                                    layoutId={`taskbar-pill-${id}`}
                                    className="absolute bottom-0.5 h-0.5 rounded-full bg-sky-400"
                                    animate={{
                                        width: isFocused ? '16px' : '6px',
                                        opacity: app.isMinimized ? 0.4 : 1
                                    }}
                                    transition={reduceMotion ? {duration:0} : { type: 'spring', stiffness: 300, damping: 30 }}
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="flex items-center gap-1 h-full min-w-32 justify-end text-xs font-normal">
                <button
                    aria-label="Quick settings" aria-expanded={isActionCenterOpen} data-menu-trigger="action" onClick={() => setActionCenterOpen(!isActionCenterOpen)}
                    className={`flex items-center gap-2 h-9 px-2.5 rounded transition-colors hover:bg-[var(--os-hover)] ${isActionCenterOpen ? 'bg-[var(--os-hover)]' : ''}`}
                >
                    <div className="flex items-center gap-1.5 os-text">
                        {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                        <Volume2 className="h-3.5 w-3.5" />
                        {isCharging ? <BatteryCharging className="h-3.5 w-3.5 text-green-400" /> : <Battery className="h-3.5 w-3.5" />}
                    </div>
                </button>

                {time && (
                    <div className="flex flex-col items-center justify-center h-9 px-2 rounded cursor-default text-right os-text hover:bg-[var(--os-hover)] transition-colors">
                        <span>{time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
                        <span className="text-[10px] os-muted tracking-tight">
                            {time.toLocaleDateString('en-US', { year: 'numeric', month: 'numeric', day: 'numeric' })}
                        </span>
                    </div>
                )}
            </div>
            <button aria-label="Show or restore desktop" title="Show or restore desktop (Ctrl+Alt+D)" onClick={toggleDesktop} className="ml-2 h-full w-3 shrink-0 border-l os-border hover:bg-white/15" />
        </div>
    );
}
