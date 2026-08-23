'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Home, Shield, Star, Globe, Plus, X } from 'lucide-react';
import { useOSStore } from '@/store/useOSStore';

interface TabData {
    id: string;
    url: string;
    history: string[];
    historyIndex: number;
    iframeKey: number;
}

export default function Browser() {
    const { updateAppTitle, browserUrl, setBrowserUrl, closeApp, isMobile } = useOSStore();
    const defaultUrl = '/start';

    const [tabs, setTabs] = useState<TabData[]>([{
        id: `tab-${Date.now()}`,
        url: browserUrl || defaultUrl,
        history: [browserUrl || defaultUrl],
        historyIndex: 0,
        iframeKey: 0
    }]);
    
    const [activeTabId, setActiveTabId] = useState<string>(tabs[0].id);
    const [inputUrl, setInputUrl] = useState(browserUrl || defaultUrl);
    const [isLoading, setIsLoading] = useState(false);
    
    const [showMobileTabs, setShowMobileTabs] = useState(false);

    const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

    useEffect(() => {
        if (activeTab) {
            setInputUrl(activeTab.url);
            setBrowserUrl(activeTab.url); 
            
            try {
                const domain = activeTab.url.startsWith('/')
                    ? (activeTab.url === '/admin' ? 'Admin Gateway' : 'Start Page')
                    : new URL(activeTab.url).hostname.replace('www.', '');
                updateAppTitle('browser', `${domain} - Web Browser`);
            } catch {
                updateAppTitle('browser', 'Web Browser');
            }
        }
    }, [activeTabId, activeTab?.url, updateAppTitle, setBrowserUrl]);

    useEffect(() => {
        if (browserUrl && activeTab && browserUrl !== activeTab.url) {
            const newHistory = activeTab.history.slice(0, activeTab.historyIndex + 1);
            updateActiveTab({
                url: browserUrl,
                history: [...newHistory, browserUrl],
                historyIndex: newHistory.length
            });
            setInputUrl(browserUrl);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [browserUrl]);

    const updateActiveTab = (updates: Partial<TabData>) => {
        setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, ...updates } : t));
    };

    const handleNavigate = (e?: React.FormEvent) => {
        e?.preventDefault();
        let finalUrl = inputUrl.trim();
        if (!finalUrl) return;

        setIsLoading(true);

        if (finalUrl === '/admin' || finalUrl.toLowerCase() === 'admin') {
            finalUrl = '/admin';
        } else if (finalUrl === '/start' || finalUrl.toLowerCase() === 'start') {
            finalUrl = '/start';
        } else if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
            finalUrl = `https://${finalUrl}`;
        }

        // MOBILE UX SAFETY INTERCEPTOR: 
        // External sites (like Vercel apps or Google OAuth) freeze inside mobile iframes due to browser security walls.
        // We gracefully open them in a secure new tab so the user experiences 100% interactivity.
        const isExternalSite = !finalUrl.startsWith('/') && !finalUrl.includes(window.location.hostname);
        if (isMobile && isExternalSite) {
            setIsLoading(false);
            window.open(finalUrl, '_blank', 'noopener,noreferrer');
            return;
        }

        const newHistory = activeTab.history.slice(0, activeTab.historyIndex + 1);
        updateActiveTab({
            url: finalUrl,
            history: [...newHistory, finalUrl],
            historyIndex: newHistory.length
        });
    };

    const addNewTab = () => {
        const newTab: TabData = {
            id: `tab-${Date.now()}`,
            url: defaultUrl,
            history: [defaultUrl],
            historyIndex: 0,
            iframeKey: 0
        };
        setTabs([...tabs, newTab]);
        setActiveTabId(newTab.id); 
        setShowMobileTabs(false);
    };

    const closeTab = (e: React.MouseEvent, id: string) => {
        e.stopPropagation(); 
        if (tabs.length === 1) {
            closeApp('browser');
            return;
        }
        const newTabs = tabs.filter(t => t.id !== id);
        setTabs(newTabs);

        if (activeTabId === id) {
            const closedIndex = tabs.findIndex(t => t.id === id);
            const nextActive = newTabs[closedIndex - 1] || newTabs[0];
            setActiveTabId(nextActive.id);
        }
    };

    const handleBack = () => {
        if (activeTab.historyIndex > 0) {
            setIsLoading(true);
            const newIndex = activeTab.historyIndex - 1;
            updateActiveTab({ historyIndex: newIndex, url: activeTab.history[newIndex] });
        }
    };

    const handleForward = () => {
        if (activeTab.historyIndex < activeTab.history.length - 1) {
            setIsLoading(true);
            const newIndex = activeTab.historyIndex + 1;
            updateActiveTab({ historyIndex: newIndex, url: activeTab.history[newIndex] });
        }
    };

    const handleReload = () => {
        setIsLoading(true);
        updateActiveTab({ iframeKey: activeTab.iframeKey + 1 });
    };

    const handleHome = () => {
        if (activeTab.url !== defaultUrl) {
            setIsLoading(true);
            const newHistory = activeTab.history.slice(0, activeTab.historyIndex + 1);
            updateActiveTab({
                url: defaultUrl,
                history: [...newHistory, defaultUrl],
                historyIndex: newHistory.length
            });
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-[#1e1e1e] font-sans text-xs relative">
            
            {/* --- DESKTOP MULTI-TAB RIBBON --- */}
            {!isMobile && (
                <div className="flex items-end w-full bg-[#0a0a0a] px-2 pt-2 gap-1 overflow-x-auto no-scrollbar shrink-0 h-10 select-none">
                    {tabs.map(tab => (
                        <div 
                            key={tab.id}
                            onClick={() => setActiveTabId(tab.id)}
                            className={`flex items-center gap-2 h-full px-4 rounded-t-lg border-t border-x min-w-35 max-w-50 cursor-pointer transition-colors shrink-0 ${
                                activeTabId === tab.id 
                                    ? 'bg-[#202020] border-white/10 text-white/90' 
                                    : 'bg-[#141414] border-transparent text-white/50 hover:bg-[#1a1a1a]'
                            }`}
                        >
                            <Globe className={`h-3.5 w-3.5 shrink-0 ${activeTabId === tab.id ? 'text-sky-400' : 'text-gray-500'}`} />
                            <span className="text-xs truncate flex-1">
                                {tab.url === '/start' ? 'Start Page' : tab.url}
                            </span>
                            <button onClick={(e) => closeTab(e, tab.id)} className="p-1.5 hover:bg-white/10 rounded-full shrink-0">
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                    <button onClick={addNewTab} className="p-1.5 hover:bg-white/10 rounded-full text-white/70 mb-1 ml-1 shrink-0">
                        <Plus className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* --- NAVIGATION CONTROLS (RESPONSIVE) --- */}
            <div className={`flex items-center bg-[#202020] border-b border-white/10 px-2 gap-2 text-white/70 shrink-0 ${isMobile ? 'h-14' : 'h-12'} select-none`}>
                <div className="flex items-center gap-0.5 shrink-0">
                    <button onClick={handleBack} disabled={activeTab.historyIndex === 0} className="p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent">
                        <ArrowLeft className="h-5 w-5 sm:h-4 sm:w-4" />
                    </button>
                    <button onClick={handleForward} disabled={activeTab.historyIndex === activeTab.history.length - 1} className="p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent">
                        <ArrowRight className="h-5 w-5 sm:h-4 sm:w-4" />
                    </button>
                    
                    <button onClick={handleHome} className={`hover:bg-white/10 rounded-full transition-colors ${isMobile ? 'p-2' : 'p-1.5'}`}>
                        <Home className={isMobile ? "h-5 w-5" : "h-4 w-4"} />
                    </button>
                    {!isMobile && (
                        <button onClick={handleReload} className="p-1.5 hover:bg-white/10 rounded-full transition-colors">
                            <RotateCw className={`h-4 w-4 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
                        </button>
                    )}
                </div>

                <form onSubmit={handleNavigate} className={`flex-1 flex items-center bg-[#141414] border border-white/10 rounded-full px-4 gap-2 focus-within:border-sky-500/50 focus-within:bg-[#1a1a1a] transition-all ${isMobile ? 'h-10 mx-1' : 'h-7'}`}>
                    <Shield className={`${isMobile ? 'h-4 w-4' : 'h-3.5 w-3.5'} text-green-400 shrink-0`} />
                    <input 
                        type="text" 
                        value={inputUrl}
                        onChange={(e) => setInputUrl(e.target.value)}
                        className={`flex-1 bg-transparent outline-none text-white/90 ${isMobile ? 'text-[14px]' : 'text-[13px]'}`}
                        placeholder="Search or enter web address"
                    />
                    {!isMobile && <button type="button" className="p-1 hover:bg-white/10 rounded-full shrink-0"><Star className="h-3.5 w-3.5" /></button>}
                </form>

                {isMobile && (
                    <button onClick={() => setShowMobileTabs(true)} className="relative flex items-center justify-center h-8 w-8 mr-1 rounded-lg border-2 border-white/50 text-white/90 font-bold text-[12px] active:scale-95 transition-transform shrink-0">
                        {tabs.length}
                    </button>
                )}
            </div>

            {/* --- CANVAS --- */}
            <div className="flex-1 w-full relative bg-white">
                {tabs.map(tab => (
                    <div 
                        key={`${tab.id}-${tab.iframeKey}`}
                        className={`absolute inset-0 w-full h-full ${tab.id === activeTabId ? 'block z-10' : 'hidden'}`}
                        style={{ WebkitOverflowScrolling: 'touch' }}
                    >
                        <iframe 
                            src={tab.url}
                            onLoad={() => { if(tab.id === activeTabId) setIsLoading(false); }}
                            className="w-full h-full border-none"
                            title={`Browser Tab ${tab.id}`}
                        />
                    </div>
                ))}
            </div>

            {/* --- ANDROID MOBILE TAB SWITCHER --- */}
            {isMobile && showMobileTabs && (
                <div className="absolute inset-0 z-9999 flex flex-col h-full w-full bg-[#111111] text-white overflow-hidden animate-in fade-in zoom-in-95 duration-200 select-none">
                    <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0 bg-[#1a1a1a]">
                        <span className="text-lg font-medium">Tabs ({tabs.length})</span>
                        <div className="flex items-center gap-4">
                            <button onClick={addNewTab} className="p-2 bg-white/10 rounded-full active:scale-95 transition-transform"><Plus className="h-5 w-5" /></button>
                            <button onClick={() => setShowMobileTabs(false)} className="font-semibold text-sky-400 text-sm">Done</button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-4">
                        {tabs.map(tab => (
                            <div key={tab.id} className="relative flex flex-col bg-[#222] rounded-xl overflow-hidden border border-white/10 h-40 shadow-lg">
                                <div className="flex items-center justify-between bg-[#333] px-2 py-2 shrink-0">
                                    <span className="text-[10px] truncate max-w-[80%] opacity-80">{tab.url === '/start' ? 'Start Page' : tab.url}</span>
                                    <button onClick={(e) => closeTab(e, tab.id)} className="p-1 hover:bg-white/10 rounded-full"><X className="h-3 w-3"/></button>
                                </div>
                                <div 
                                    className="flex-1 cursor-pointer bg-white flex items-center justify-center relative"
                                    onClick={() => { setActiveTabId(tab.id); setShowMobileTabs(false); }}
                                >
                                    <Globe className="h-10 w-10 text-gray-300" />
                                    {activeTabId === tab.id && <div className="absolute inset-0 ring-4 ring-inset ring-sky-500 rounded-b-xl" />}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}