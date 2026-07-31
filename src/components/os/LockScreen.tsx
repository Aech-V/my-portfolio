'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore } from '@/store/useOSStore';
import { Power, Wifi, Accessibility } from 'lucide-react';

export default function LockScreen() {
    const { isLocked, showCredentials, setCredentialsVisibility, unlock } = useOSStore();
    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        setTime(new Date());
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isLocked) return;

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
    }, [isLocked, showCredentials, setCredentialsVisibility, unlock]);

    if (!time) return null;

    const formattedTime = time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    const formattedDate = time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    return (
        <AnimatePresence>
            {isLocked && (
                <motion.div
                    key="lock-screen"
                    initial={{ y: 0 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
                    className="fixed inset-0 z-9999 flex flex-col justify-between overflow-hidden bg-black text-white"
                    onClick={() => !showCredentials && setCredentialsVisibility(true)}
                >
                    <div
                        className={`absolute inset-0 bg-[url('/wallpapers/bloom-dark.jpg')] bg-cover bg-center bg-no-repeat transition-all duration-500 ${showCredentials ? 'scale-105 blur-2xl brightness-50' : 'scale-100 blur-0'
                            }`}
                    />

                    {/* Top Section */}
                    <div className="relative z-10 flex w-full flex-col items-center pt-24">
                        <AnimatePresence>
                            {!showCredentials && (
                                <motion.div
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -40 }}
                                    transition={{ duration: 0.3 }}
                                    className="flex flex-col items-center select-none cursor-default"
                                >
                                    <h1 className="text-8xl font-semibold tracking-tight">{formattedTime}</h1>
                                    <h2 className="mt-4 text-2xl font-medium">{formattedDate}</h2>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Center Section */}
                    <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
                        <AnimatePresence>
                            {showCredentials && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.3 }}
                                    className="flex flex-col items-center"
                                >
                                    {/* User Avatar */}
                                    <div className="h-40 w-40 overflow-hidden rounded-full border-2 border-white/10 shadow-2xl">
                                        <div className="h-full w-full bg-linear-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-4xl font-bold">
                                            {/* Replace with an <img src="/your-photo.jpg" /> later */}
                                            ME
                                        </div>
                                    </div>

                                    <h2 className="mt-6 text-3xl font-semibold tracking-wide">Admin User</h2>

                                    {/* Sign In Button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            unlock();
                                        }}
                                        className="mt-8 rounded-md border border-white/20 bg-white/10 px-10 py-2.5 text-lg font-medium backdrop-blur-md transition-all hover:bg-white/20 active:scale-95"
                                    >
                                        Sign In
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Bottom Toolbar */}
                    <div className="relative z-10 flex w-full justify-between p-8">
                        <div></div>
                        <div className="flex gap-6 text-white/80">
                            <Wifi className="h-6 w-6 cursor-pointer hover:text-white transition-colors" />
                            <Accessibility className="h-6 w-6 cursor-pointer hover:text-white transition-colors" />
                            <Power className="h-6 w-6 cursor-pointer hover:text-white transition-colors" />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}