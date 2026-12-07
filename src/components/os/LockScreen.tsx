'use client';
import { useShallow } from 'zustand/react/shallow';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore } from '@/store/useOSStore';
import { Power, Wifi, Accessibility, ChevronUp } from 'lucide-react';
import { portfolioProfile, profileName, profileInitials } from '@/lib/portfolio-profile';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import Wallpaper from './Wallpaper';
import { usePageVisibility } from '@/hooks/useAppActivity';

export default function LockScreen() {
    const reduceMotion = useMotionPreference();
    const pageVisible = usePageVisibility();
    const { isLocked, showCredentials, setCredentialsVisibility, unlock, isMobile } = useOSStore(useShallow(state => ({ isLocked: state.isLocked, showCredentials: state.showCredentials, setCredentialsVisibility: state.setCredentialsVisibility, unlock: state.unlock, isMobile: state.isMobile })));
    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        if (!isLocked || !pageVisible) return;
        const update = () => setTime(new Date());
        const initialTimer = setTimeout(update, 0);
        const timer = setInterval(() => setTime(new Date()), 60000);
        return () => { clearTimeout(initialTimer); clearInterval(timer); };
    }, [isLocked, pageVisible]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isLocked) return;
            
            if ((e.target as HTMLElement)?.closest?.('button,a,input,select,textarea')) return;
            if (e.key === 'Enter') { e.preventDefault(); unlock(); }
            else if (e.key === 'Escape' && showCredentials) setCredentialsVisibility(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isLocked, showCredentials, setCredentialsVisibility, unlock, isMobile]);
    const hasTime = time !== null;
    useEffect(() => {
        if (!isLocked || !hasTime) return;
        const frame = requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('[data-unlock]')?.focus());
        return () => cancelAnimationFrame(frame);
    }, [isLocked, hasTime, showCredentials]);

    if (!time) return null;

    const formattedTimeDesktop = time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    const formattedDateDesktop = time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    
    // THE FIX 1: Safely parse and pad time to guarantee '04' instead of '4'
    const androidHour = time.getHours().toString().padStart(2, '0');
    const androidMinute = time.getMinutes().toString().padStart(2, '0');
    const androidDate = time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    return (
        <AnimatePresence>
            {isLocked && (
                <motion.div
                    key="lock-screen"
                    initial={{ y: 0 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.76, 0, 0.24, 1] }}
                    role="region" aria-label="Welcome to Victor’s portfolio"
                    data-theme="dark" className="os-theme safe-shell fixed inset-0 z-9999 flex flex-col justify-between overflow-y-auto bg-black text-white"
                    onClick={() => {
                        // THE FIX 3: Disable click-to-login on mobile
                        if (!isMobile && !showCredentials) setCredentialsVisibility(true);
                    }}
                >
                    <Wallpaper path="/wallpapers/bloom-dark.jpg"
                        className={`transition-all duration-700 ${
                            !isMobile && showCredentials ? 'scale-105 blur-2xl brightness-50' : 'scale-100 blur-0'
                        }`}
                    />

                    {isMobile ? (
                        /* --- ANDROID MOBILE LOCK SCREEN --- */
                        // THE FIX 2: Added Framer Motion Drag constraints for a physical swipe-to-unlock gesture
                        <motion.div 
                            className="relative z-10 flex min-h-full shrink-0 flex-col gap-8 p-6 justify-between w-full cursor-grab active:cursor-grabbing"
                            drag={reduceMotion ? false : 'y'}
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={0.4}
                            onDragEnd={(e, info) => {
                                // If the user swipes up with enough force or distance, unlock instantly
                                if (info.offset.y < -50 || info.velocity.y < -500) {
                                    unlock();
                                }
                            }}
                        >
                            <div className="flex flex-col mt-4 pointer-events-none">
                                <div className="text-[6rem] leading-none font-light tracking-tighter flex flex-col">
                                    <span>{androidHour}</span>
                                    <span className="text-sky-400">{androidMinute}</span>
                                </div>
                                <div className="mt-4 text-lg font-medium opacity-80 flex items-center gap-2">
                                    {androidDate}
                                </div>
                            </div>

                            <div className="flex shrink-0 flex-col items-center justify-end pb-6">
                                <h1 className="mb-2 text-xl font-semibold">{profileName}</h1>
                                <p className="mb-5 text-center text-sm opacity-80">{portfolioProfile.role}</p>
                                <button data-unlock onClick={(event) => { event.stopPropagation(); unlock(); }} className="mb-5 rounded-lg border border-white/20 bg-white/10 px-5 py-3 text-sm">Explore portfolio</button>
                                <a href="/portfolio" className="mb-6 text-sm underline">View projects directly</a>
                                <motion.div animate={reduceMotion ? {y:0} : { y: [0, -10, 0] }} transition={{ repeat: reduceMotion ? 0 : Infinity, duration: reduceMotion ? 0 : 2 }} className="flex flex-col items-center opacity-60">
                                    <ChevronUp className="h-6 w-6 mb-2" />
                                    <span className="text-sm font-medium tracking-widest uppercase">Swipe up to unlock</span>
                                </motion.div>
                            </div>
                        </motion.div>
                    ) : (
                        /* --- WINDOWS 11 DESKTOP LOCK SCREEN --- */
                        <>
                            <div className="relative z-10 flex w-full flex-col items-center pt-24">
                                <AnimatePresence>
                                    {!showCredentials && (
                                        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: reduceMotion ? 0 : 0.3 }} className="flex flex-col items-center select-none cursor-default">
                                            <h1 className="text-8xl font-semibold tracking-tight">{formattedTimeDesktop}</h1>
                                            <h2 className="mt-4 text-2xl font-medium">{formattedDateDesktop}</h2>
                                            <h2 className="mt-8 text-2xl font-semibold">{profileName}</h2>
                                            <p className="mt-2 text-sm text-white/80">{portfolioProfile.role}</p>
                                            <button data-unlock onClick={(event) => { event.stopPropagation(); unlock(); }} className="mt-6 rounded-lg border border-white/20 bg-white/10 px-7 py-3 text-sm hover:bg-white/20">Explore portfolio</button>
                                            <a href="/portfolio" onClick={event => event.stopPropagation()} className="mt-4 text-sm underline">View projects directly</a>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                            <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
                                <AnimatePresence>
                                    {showCredentials && (
                                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: reduceMotion ? 0 : 0.3 }} className="flex flex-col items-center">
                                            <div className="h-40 w-40 overflow-hidden rounded-full border-2 border-white/10 shadow-2xl">
                                                <div className="h-full w-full bg-linear-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-4xl font-bold">{profileInitials}</div>
                                            </div>
                                            <h2 className="mt-6 text-3xl font-semibold tracking-wide">{profileName}</h2>
                                            <p className="mt-2 text-sm text-white/80">{portfolioProfile.role}</p>
                                            <button data-unlock onClick={(e) => { e.stopPropagation(); unlock(); }} className="mt-8 rounded-md border border-white/20 bg-white/10 px-10 py-2.5 text-lg font-medium backdrop-blur-md transition-all hover:bg-white/20 active:scale-95">
                                                Explore portfolio
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                            <div className="relative z-10 flex w-full justify-between p-8">
                                <div></div>
                                <div className="flex gap-6 text-white/80">
                                    <Wifi aria-label="Network indicator" className="h-6 w-6" />
                                    <button disabled aria-label="Accessibility settings unavailable" title="Accessibility settings are not available yet" className="opacity-40 cursor-not-allowed"><Accessibility className="h-6 w-6" /></button>
                                    <button disabled aria-label="Power control unavailable" title="This portfolio cannot control device power" className="opacity-40 cursor-not-allowed"><Power className="h-6 w-6" /></button>
                                </div>
                            </div>
                        </>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
