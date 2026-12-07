'use client';
import { useShallow } from 'zustand/react/shallow';
import { useEffect, useState } from 'react';
import { useOSStore } from '@/store/useOSStore';
import { useAppSessionsStore } from '@/store/useAppSessionsStore';
import { useContentStore } from '@/store/useContentStore';
import { useVisitorFilesStore } from '@/store/useVisitorFilesStore';
import { useVisualViewport } from '@/hooks/useVisualViewport';
import { appRegistry } from '@/lib/app-registry';
import { focusAppEntry } from '@/lib/focus';
import { mobileBackAction } from '@/lib/mobile-navigation';
import { parseRepository } from '@/lib/web-address';
import { portfolioProfile } from '@/lib/portfolio-profile';
import { AppRenderer } from './AppRenderer';
import { AppIcon } from './AppIcon';
import MobileSearch from './MobileSearch';
import ActionCenter from './ActionCenter';
import Modal from './Modal';
import { Wifi, WifiOff, ChevronLeft, Circle, Square, X, SlidersHorizontal } from 'lucide-react';

export default function MobileEnvironment() {
    const { windows, focusedAppId, activeAppOrder, openApp, focusApp, closeApp, showDesktop, isOnline, batteryLevel, setActionCenterOpen, isActionCenterOpen } = useOSStore(useShallow(state => ({ windows: state.windows, focusedAppId: state.focusedAppId, activeAppOrder: state.activeAppOrder, openApp: state.openApp, focusApp: state.focusApp, closeApp: state.closeApp, showDesktop: state.showDesktop, isOnline: state.isOnline, batteryLevel: state.batteryLevel, setActionCenterOpen: state.setActionCenterOpen, isActionCenterOpen: state.isActionCenterOpen })));
    const [showRecents, setShowRecents] = useState(false);
    const visual = useVisualViewport();
    const activeApp = focusedAppId ? windows[focusedAppId] : null;
    const isAppOpen = Boolean(activeApp?.isOpen && !activeApp.isMinimized);
    const handleBack = () => {
        const os = useOSStore.getState();
        const sessions = useAppSessionsStore.getState();
        const folders = [...useContentStore.getState().folders, ...useVisitorFilesStore.getState().folders];
        let repositoryKey = '';
        try { const repository = parseRepository(os.githubRepoUrl); repositoryKey = repository.owner + '/' + repository.repo; } catch { /* No selected repository. */ }
        const path = sessions.repositoryPaths[repositoryKey] ?? '';
        const action = mobileBackAction({ app: os.focusedAppId, projectId: sessions.explorer.projectId, directory: sessions.explorer.directory, browserIndex: sessions.tabs.find(tab => tab.id === sessions.activeTabId)?.historyIndex ?? 0, repositoryPath: path });
        if (action === 'project') sessions.updateExplorer({ projectId: null });
        else if (action === 'directory') { const parent = folders.find(folder => folder._id === sessions.explorer.directory)?.parentId; sessions.updateExplorer({ directory: parent && parent !== 'root' ? parent : 'all', projectId: null, search: '' }); }
        else if (action === 'browser') sessions.travel(-1);
        else if (action === 'repository') sessions.setRepositoryPath(repositoryKey, path.split('/').slice(0,-1).join('/'));
        else showDesktop();
    };
    useEffect(() => {
        if (isAppOpen && !window.history.state?.portfolioApp) window.history.pushState({ ...window.history.state, portfolioApp: true }, '');
        const onBack = () => { useOSStore.getState().showDesktop(); setShowRecents(false); };
        window.addEventListener('popstate', onBack);
        return () => window.removeEventListener('popstate', onBack);
    }, [isAppOpen]);
    return <div className="safe-shell fixed inset-x-0 flex flex-col overflow-hidden os-surface os-text" style={{ top: visual?.top ?? 0, height: visual?.height ?? '100dvh' }}>
        <header className="flex min-h-9 shrink-0 items-center justify-between gap-2 os-toolbar px-4 text-xs"><span>Victor’s workspace</span><span aria-label={isOnline ? 'Online' : 'Offline'} className="flex items-center gap-2">{isOnline ? <Wifi aria-hidden="true" className="h-4 w-4" /> : <WifiOff aria-hidden="true" className="h-4 w-4" />} {batteryLevel === null ? 'Battery unavailable' : batteryLevel + '%'}</span></header>
        <div className="relative min-h-0 flex-1 overflow-hidden">
            {isAppOpen && focusedAppId ? <section className="absolute inset-0 flex flex-col os-surface" data-os-window data-app-region={focusedAppId} data-active-window="true" role="region" aria-label={activeApp?.title} tabIndex={-1}>
                <header className="flex min-h-12 shrink-0 items-center gap-2 border-b os-border os-toolbar px-2"><button aria-label="Back in app" onClick={handleBack} className="h-11 w-11 shrink-0 rounded-full"><ChevronLeft className="mx-auto h-5 w-5" /></button><h2 data-focus-entry tabIndex={-1} className="truncate text-sm font-medium">{activeApp?.title}</h2></header>
                <div className="min-h-0 flex-1 overflow-hidden"><AppRenderer id={focusedAppId} /></div>
            </section> : <section className="h-full overflow-y-auto p-4" aria-label="Portfolio launcher">
                <header className="mb-5 space-y-2"><h1 data-focus-entry tabIndex={-1} className="text-2xl font-semibold">{portfolioProfile.name}</h1><p className="text-sm leading-6 os-accent">{portfolioProfile.role}</p><p className="text-sm os-muted">Explore my work, engineering skills, and project notes.</p></header>
                <MobileSearch />
                <nav aria-label="Portfolio apps" className="mt-6 grid grid-cols-3 gap-3">{appRegistry.map(app => <button key={app.id} onClick={() => openApp(app.id)} className="flex min-h-24 min-w-0 flex-col items-center justify-center gap-2 rounded-xl border os-border os-panel p-3"><AppIcon id={app.id} className={'h-7 w-7 ' + app.color} /><span className="text-center text-xs">{app.mobileName}</span></button>)}</nav>
                <a href="/portfolio" className="mt-6 inline-block py-3 text-sm os-accent underline">Read the portfolio overview</a>
            </section>}
        </div>
        <nav aria-label="Phone navigation" className="flex min-h-12 shrink-0 items-center justify-around border-t os-border os-toolbar px-2"><button aria-label="Recent apps" aria-haspopup="dialog" onClick={() => setShowRecents(true)} className="h-11 w-11"><Square className="mx-auto h-5 w-5" /></button><button data-phone-home aria-label="Home" onClick={() => { showDesktop(); setShowRecents(false); }} className="h-11 w-11"><Circle className="mx-auto h-6 w-6" /></button><button aria-label="Back" onClick={handleBack} className="h-11 w-11"><ChevronLeft className="mx-auto h-6 w-6" /></button><button data-menu-trigger="action" aria-label="Quick settings" aria-expanded={isActionCenterOpen} onClick={() => setActionCenterOpen(!isActionCenterOpen)} className="h-11 w-11"><SlidersHorizontal className="mx-auto h-5 w-5" /></button></nav>
        <ActionCenter />
        {showRecents && <Modal title="Recent apps" onClose={() => setShowRecents(false)} className="max-w-lg"><section className="p-5"><header className="mb-4 flex items-center justify-between"><h2 data-dialog-entry tabIndex={-1} className="text-lg font-semibold">Recent apps</h2><button onClick={() => setShowRecents(false)} className="min-h-11 px-3">Done</button></header>{activeAppOrder.length ? [...activeAppOrder].reverse().map(id => <div key={id} className="mb-3 flex min-w-0 items-center gap-2 rounded-xl bg-[var(--os-hover)]"><button onClick={() => { focusApp(id); setShowRecents(false); requestAnimationFrame(()=>focusAppEntry(id)); }} className="flex min-w-0 flex-1 items-center gap-3 p-4"><AppIcon id={id} className="h-6 w-6 shrink-0" /><span className="truncate text-left text-sm">{windows[id].title}</span></button><button aria-label={'Close ' + windows[id].title} onClick={() => closeApp(id)} className="h-11 w-11 shrink-0"><X className="mx-auto h-5 w-5" /></button></div>) : <p className="text-sm os-muted">No open apps.</p>}</section></Modal>}
    </div>;
}
