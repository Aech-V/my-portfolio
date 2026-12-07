'use client';
import { useShallow } from 'zustand/react/shallow';

import { useState } from 'react';
import { Lock, Sun, Moon, ShieldCheck, KeyRound, Loader2 } from 'lucide-react';
import { useClientReady } from '@/hooks/useClientReady';
import { useOSStore } from '@/store/useOSStore';

interface LoginScreenProps {
    onLogin: (key: string) => Promise<boolean>;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
    const [keyInput, setKeyInput] = useState('');
    const [authError, setAuthError] = useState(false);
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const isMounted = useClientReady();

    const { isDarkMode, toggleTheme } = useOSStore(useShallow(state => ({ isDarkMode: state.isDarkMode, toggleTheme: state.toggleTheme })));



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (keyInput.trim() === '') {
            setAuthError(true);
            return;
        }

        // Start loading animation
        setIsAuthenticating(true);
        setAuthError(false);

        // Wait for the server to verify the key
        const isValid = await onLogin(keyInput);

        if (!isValid) {
            setAuthError(true);
            setIsAuthenticating(false);
        }
        // If successful, the parent controller unmounts this component instantly, 
        // so we don't need to manually set loading to false.
    };

    if (!isMounted) return <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0a0a]' : 'bg-gray-50'}`} />;

    return (
        <div className={`min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans transition-colors duration-500 ${isDarkMode ? 'bg-[#0a0a0a] text-white' : 'bg-gray-50 text-gray-900'}`}>

            {/* Floating Theme Toggle (Remains the same) */}
            <div className="absolute top-6 right-6 sm:top-8 sm:right-8">
                <button aria-label="Toggle theme" onClick={toggleTheme} className={`p-2.5 rounded-full backdrop-blur-md border transition-all duration-300 ${isDarkMode ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white/70 hover:text-white shadow-[0_0_15px_rgba(255,255,255,0.05)]' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-gray-900 shadow-sm'}`}>
                    {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-center w-full">
                    <div className={`h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg transition-colors duration-500 ${isDarkMode ? 'bg-sky-500/10 border border-sky-500/20' : 'bg-blue-600'}`}>
                        {isDarkMode ? <ShieldCheck className="h-7 w-7 text-sky-400" /> : <Lock className="h-7 w-7 text-white" />}
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight">Admin Workspace</h2>
                <p className={`mt-2 text-center text-sm ${isDarkMode ? 'text-white/50' : 'text-gray-600'}`}>Secure portfolio management portal</p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md animate-in fade-in zoom-in-95 duration-500 delay-100 fill-mode-both">
                <div className={`py-8 px-4 sm:rounded-2xl sm:px-10 transition-colors duration-500 ${isDarkMode ? 'bg-[#141414] border border-white/10 shadow-2xl shadow-black/50' : 'bg-white border border-gray-100 shadow-xl shadow-gray-200/50'}`}>
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="password" className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>Authentication Key</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <KeyRound className={`h-4 w-4 ${isDarkMode ? 'text-white/30' : 'text-gray-400'}`} />
                                </div>
                                <input
                                    id="password"
                                    type="password"
                                    required
                                    value={keyInput}
                                    onChange={(e) => {
                                        setKeyInput(e.target.value);
                                        setAuthError(false);
                                    }}
                                    disabled={isAuthenticating}
                                    className={`appearance-none block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm transition-all outline-none disabled:opacity-50 ${isDarkMode ? 'bg-[#0a0a0a] border border-white/10 text-white placeholder-white/30 focus:border-sky-500 focus:ring-1 focus:ring-sky-500/50' : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-sm'
                                        }`}
                                    placeholder="Enter your secret key"
                                />
                            </div>
                            {authError && <p role="alert" className="mt-2 text-xs font-medium text-red-500 animate-pulse">Access Denied. Invalid authentication key.</p>}
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={isAuthenticating}
                                className={`w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed ${isDarkMode
                                        ? 'bg-sky-500 hover:bg-sky-400 text-white shadow-[0_0_15px_rgba(14,165,233,0.3)] hover:shadow-[0_0_25px_rgba(14,165,233,0.5)] border border-sky-400/50 focus:ring-sky-500 focus:ring-offset-[#141414]'
                                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm border border-transparent focus:ring-blue-500 focus:ring-offset-white'
                                    }`}
                            >
                                {isAuthenticating ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
                                    </>
                                ) : (
                                    'Access Dashboard'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}