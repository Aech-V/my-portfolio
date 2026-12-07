'use client';
import { useShallow } from 'zustand/react/shallow';

import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Home, Star, Globe, Plus, X } from 'lucide-react';
import { useOSStore } from '@/store/useOSStore';
import { useAppSessionsStore } from '@/store/useAppSessionsStore';
import BrowserHome from './BrowserHome';
import Modal from '@/components/os/Modal';
import { resolveWebAddress } from '@/lib/web-address';
import { useAppActivity } from '@/hooks/useAppActivity';

export default function Browser() {
    const active = useAppActivity('browser');
    const { updateAppTitle, launchUrl, closeApp, isMobile } = useOSStore(useShallow(state => ({ updateAppTitle: state.updateAppTitle, launchUrl: state.launchUrl, closeApp: state.closeApp, isMobile: state.isMobile })));
    const tabs = useAppSessionsStore(state => state.tabs);
    const activeTabId = useAppSessionsStore(state => state.activeTabId);
    const setActiveTabId = useAppSessionsStore(state => state.selectTab);
    const addTab = useAppSessionsStore(state => state.addTab);
    const removeTab = useAppSessionsStore(state => state.closeTab);
    const travel = useAppSessionsStore(state => state.travel);
    const reloadTab = useAppSessionsStore(state => state.reloadTab);
    const sessionError = useAppSessionsStore(state => state.storageError);
    const activeTab = tabs.find(tab => tab.id === activeTabId) ?? tabs[0];
    const [editingAddress, setEditingAddress] = useState<{ tabId: string; original: string; input: string } | null>(null);
    const inputUrl = editingAddress?.tabId === activeTab.id && editingAddress.original === activeTab.url ? editingAddress.input : activeTab.url;
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('');
    const [externalUrl, setExternalUrl] = useState<string | null>(null);
    const [showMobileTabs, setShowMobileTabs] = useState(false);
    useEffect(() => {
        const domain = activeTab.url.startsWith('/') ? (activeTab.url.startsWith('/admin') ? 'Admin Gateway' : 'Start Page') : new URL(activeTab.url).hostname;
        updateAppTitle('browser', `${domain} - Web Browser`);
    }, [activeTab.url, updateAppTitle]);
    const navigate = (input: string) => {
        try {
            const result = launchUrl(input);
            setExternalUrl(result === 'external' ? resolveWebAddress(input, window.location.origin).url : null);
            setIsLoading(result === 'embedded' && input !== '/start');
            setStatus(result === 'external' ? 'Opened in your browser. Use the link below if the new tab was blocked.' : '');
            setEditingAddress(null);
        } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not open this address.'); }
    };
    const handleNavigate = (event?: React.FormEvent) => { event?.preventDefault(); navigate(inputUrl); };
    const addNewTab = () => { addTab(); setShowMobileTabs(false); setIsLoading(false); };
    const closeTab = (event: React.MouseEvent, id: string) => {
        event.stopPropagation(); removeTab(id);
        if (tabs.length === 1) closeApp('browser');
    };
    const handleBack = () => travel(-1);
    const handleForward = () => travel(1);
    const handleReload = () => { setIsLoading(true); reloadTab(); };
    const handleHome = () => navigate('/start');
    return (
        <div className="flex flex-col h-full w-full os-surface font-sans text-xs relative">

            {/* --- DESKTOP MULTI-TAB RIBBON --- */}
            {!isMobile && (
                <div className="flex items-end w-full os-surface px-2 pt-2 gap-1 overflow-x-auto no-scrollbar shrink-0 h-10 select-none">
                    {tabs.map(tab => (
                        <div
                            key={tab.id}
                            className={`flex items-center gap-2 h-full px-4 rounded-t-lg border-t border-x min-w-35 max-w-50 cursor-pointer transition-colors shrink-0 ${
                                activeTabId === tab.id
                                    ? 'os-toolbar os-border os-text'
                                    : 'os-field border-transparent os-muted hover:os-toolbar'
                            }`}
                        >
                            <Globe className={`h-3.5 w-3.5 shrink-0 ${activeTabId === tab.id ? 'os-accent' : 'os-muted'}`} />
                            <button aria-label={'Switch to tab '+tab.url} aria-pressed={activeTabId===tab.id} onClick={()=>setActiveTabId(tab.id)} className="min-w-0 flex-1 truncate text-left text-xs">
                                {tab.url === '/start' ? 'Start Page' : tab.url}
                            </button>
                            <button aria-label={`Close tab ${tab.url}`} onClick={(e) => closeTab(e, tab.id)} className="p-1.5 hover:bg-[var(--os-hover)] rounded-full shrink-0">
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                    <button aria-label="New tab" onClick={addNewTab} className="p-1.5 hover:bg-[var(--os-hover)] rounded-full os-muted mb-1 ml-1 shrink-0">
                        <Plus className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* --- NAVIGATION CONTROLS (RESPONSIVE) --- */}
            <div className={`flex items-center os-toolbar border-b os-border px-2 gap-2 os-muted shrink-0 ${isMobile ? 'h-14' : 'h-12'} select-none`}>
                <div className="flex items-center gap-0.5 shrink-0">
                    <button aria-label="Back" onClick={handleBack} disabled={activeTab.historyIndex === 0} className="p-2 hover:bg-[var(--os-hover)] rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent">
                        <ArrowLeft className="h-5 w-5 sm:h-4 sm:w-4" />
                    </button>
                    <button aria-label="Forward" onClick={handleForward} disabled={activeTab.historyIndex === activeTab.history.length - 1} className="p-2 hover:bg-[var(--os-hover)] rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent">
                        <ArrowRight className="h-5 w-5 sm:h-4 sm:w-4" />
                    </button>

                    <button aria-label="Browser home" onClick={handleHome} className={`hover:bg-[var(--os-hover)] rounded-full transition-colors ${isMobile ? 'p-2' : 'p-1.5'}`}>
                        <Home className={isMobile ? "h-5 w-5" : "h-4 w-4"} />
                    </button>
                    {!isMobile && (
                        <button aria-label="Reload" onClick={handleReload} className="p-1.5 hover:bg-[var(--os-hover)] rounded-full transition-colors">
                            <RotateCw className={`h-4 w-4 ${isLoading ? 'animate-spin os-accent' : ''}`} />
                        </button>
                    )}
                </div>

                <form onSubmit={handleNavigate} className={`min-w-0 flex-1 flex items-center os-field border os-border rounded-full px-4 gap-2 focus-within:border-sky-500/50 focus-within:os-toolbar transition-all ${isMobile ? 'h-10 mx-1' : 'h-7'}`}>
                    <Globe aria-hidden="true" className={`${isMobile ? 'h-4 w-4' : 'h-3.5 w-3.5'} os-muted shrink-0`} />
                    <input
                        aria-label="Web address"
                        type="text"
                        value={inputUrl}
                        onChange={(e) => setEditingAddress({ tabId: activeTab.id, original: activeTab.url, input: e.target.value })}
                        className={`min-w-0 flex-1 bg-transparent outline-none os-text ${isMobile ? 'text-[14px]' : 'text-[13px]'}`}
                        placeholder="Search or enter web address"
                    />
                    {!isMobile && <button type="button" disabled aria-label="Bookmarks unavailable" title="Bookmarks are not available yet" className="p-1 opacity-30 cursor-not-allowed rounded-full shrink-0"><Star className="h-3.5 w-3.5" /></button>}
                </form>

                {isMobile && (
                    <button aria-label="Browser tabs" aria-haspopup="dialog" onClick={() => setShowMobileTabs(true)} className="relative flex items-center justify-center h-8 w-8 mr-1 rounded-lg border-2 os-border0 os-text font-bold text-[12px] active:scale-95 transition-transform shrink-0">
                        {tabs.length}
                    </button>
                )}
            </div>

            <div className="px-3 py-2 text-[11px] os-muted border-b os-border flex gap-3 items-center">
                <span role="status" className="flex-1">{sessionError ?? (status || 'Tabs and navigation are restored on this device.')}</span>
                {(externalUrl || !activeTab.url.startsWith('/')) && <a href={externalUrl ?? activeTab.url} target="_blank" rel="noopener noreferrer" className="os-accent">Open externally</a>}
            </div>
            {/* --- CANVAS --- */}
            <div className="flex-1 w-full relative bg-white">
                {[activeTab].map(tab => (
                    <div
                        key={`${tab.id}-${tab.iframeKey}`}
                        className={`absolute inset-0 w-full h-full ${tab.id === activeTabId ? 'block z-10' : 'hidden'}`}
                        style={{ WebkitOverflowScrolling: 'touch' }}
                    >
                        {tab.url === '/start' ? <BrowserHome onNavigate={navigate} active={active} /> : active ? <iframe
                            src={tab.url}
                            onLoad={() => { if(tab.id === activeTabId) setIsLoading(false); }}
                            className="w-full h-full border-none"
                            referrerPolicy="no-referrer"
                            title={`Browser: ${tab.url}`}
                        /> : <p role="status" className="os-surface p-6">This page is paused while the browser is hidden.</p>}
                    </div>
                ))}
            </div>

            {isMobile && showMobileTabs && <Modal title="Browser tabs" onClose={()=>setShowMobileTabs(false)} className="max-w-lg"><section className="p-4"><header className="mb-4 flex items-center justify-between"><h2 data-dialog-entry tabIndex={-1} className="text-lg font-semibold">Tabs ({tabs.length})</h2><button aria-label="New tab" onClick={addNewTab} className="h-11 w-11"><Plus className="mx-auto h-5 w-5" /></button><button onClick={()=>setShowMobileTabs(false)} className="min-h-11 px-3">Done</button></header><div className="space-y-3">{tabs.map(tab=><div key={tab.id} className="flex min-w-0 items-center gap-2 rounded-xl border os-border bg-[var(--os-hover)]"><button aria-label={'Switch to tab '+tab.url} aria-pressed={activeTabId===tab.id} onClick={()=>{setActiveTabId(tab.id);setShowMobileTabs(false);}} className="min-w-0 flex-1 truncate p-4 text-left text-sm">{tab.url==='/start'?'Start Page':tab.url}</button><button aria-label={'Close tab '+tab.url} onClick={event=>closeTab(event,tab.id)} className="h-11 w-11 shrink-0"><X className="mx-auto h-5 w-5" /></button></div>)}</div></section></Modal>}

        </div>
    );
}
