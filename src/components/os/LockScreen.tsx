'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore } from '@/store/useOSStore';
import { Power, Wifi, Accessibility, ChevronUp } from 'lucide-react';

export default function LockScreen() {
    const { isLocked, showCredentials, setCredentialsVisibility, unlock, isMobile } = useOSStore();
    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        setTime(new Date());
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isLocked) return;
            
            // Mobile users can hit enter to bypass lock
            if (isMobile) {
                if (e.key === 'Enter') unlock();
                return;
            }

            if (!showCredentials) {
                setCredentialsVisibility(true);
            } else if (e.key === 'Enter') {
                unlock();
            } else if (e.key === 'Escape') {
                setCredentialsVisibility(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isLocked, showCredentials, setCredentialsVisibility, unlock, isMobile]);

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
                    transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
                    className="fixed inset-0 z-9999 flex flex-col justify-between overflow-hidden bg-black text-white"
                    onClick={() => {
                        // THE FIX 3: Disable click-to-login on mobile
                        if (!isMobile && !showCredentials) setCredentialsVisibility(true);
                    }}
                >
                    <div
                        className={`absolute inset-0 bg-[url('/wallpapers/bloom-dark.jpg')] bg-cover bg-center bg-no-repeat transition-all duration-700 ${
                            !isMobile && showCredentials ? 'scale-105 blur-2xl brightness-50' : 'scale-100 blur-0'
                        }`}
                    />

                    {isMobile ? (
                        /* --- ANDROID MOBILE LOCK SCREEN --- */
                        // THE FIX 2: Added Framer Motion Drag constraints for a physical swipe-to-unlock gesture
                        <motion.div 
                            className="relative z-10 flex flex-col h-full p-8 justify-between w-full cursor-grab active:cursor-grabbing"
                            drag="y"
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={0.4}
                            onDragEnd={(e, info) => {
                                // If the user swipes up with enough force or distance, unlock instantly
                                if (info.offset.y < -50 || info.velocity.y < -500) {
                                    unlock();
                                }
                            }}
                        >
                            <div className="flex flex-col mt-12 pointer-events-none">
                                <div className="text-[6rem] leading-none font-light tracking-tighter flex flex-col">
                                    <span>{androidHour}</span>
                                    <span className="text-sky-400">{androidMinute}</span>
                                </div>
                                <div className="mt-4 text-lg font-medium opacity-80 flex items-center gap-2">
                                    {androidDate}
                                </div>
                            </div>

                            <div className="flex flex-col items-center justify-end h-full pb-10 pointer-events-none">
                                <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="flex flex-col items-center opacity-60">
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
                                        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.3 }} className="flex flex-col items-center select-none cursor-default">
                                            <h1 className="text-8xl font-semibold tracking-tight">{formattedTimeDesktop}</h1>
                                            <h2 className="mt-4 text-2xl font-medium">{formattedDateDesktop}</h2>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                            <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
                                <AnimatePresence>
                                    {showCredentials && (
                                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="flex flex-col items-center">
                                            <div className="h-40 w-40 overflow-hidden rounded-full border-2 border-white/10 shadow-2xl">
                                                <div className="h-full w-full bg-linear-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-4xl font-bold">ME</div>
                                            </div>
                                            <h2 className="mt-6 text-3xl font-semibold tracking-wide">Admin User</h2>
                                            <button onClick={(e) => { e.stopPropagation(); unlock(); }} className="mt-8 rounded-md border border-white/20 bg-white/10 px-10 py-2.5 text-lg font-medium backdrop-blur-md transition-all hover:bg-white/20 active:scale-95">
                                                Sign In
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                            <div className="relative z-10 flex w-full justify-between p-8">
                                <div></div>
                                <div className="flex gap-6 text-white/80">
                                    <Wifi className="h-6 w-6 cursor-pointer hover:text-white transition-colors" />
                                    <Accessibility className="h-6 w-6 cursor-pointer hover:text-white transition-colors" />
                                    <Power className="h-6 w-6 cursor-pointer hover:text-white transition-colors" />
                                </div>
                            </div>
                        </>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}