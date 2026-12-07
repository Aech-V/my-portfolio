'use client';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { profileName, profileInitials } from '@/lib/portfolio-profile';
import { useOSStore } from '@/store/useOSStore';
import { useContentStore } from '@/store/useContentStore';
import { useAppSessionsStore } from '@/store/useAppSessionsStore';
import { useVisitorFilesStore } from '@/store/useVisitorFilesStore';
import { appRegistry } from '@/lib/app-registry';
import { portfolioProjects } from '@/data/curated-projects';
import { searchPortfolio, type SearchResult } from '@/lib/portfolio-search';
import { AppIcon } from './AppIcon';
import { FileText, Folder, LogOut, RotateCcw, Search, Box } from 'lucide-react';
import { openSearchResult } from '@/lib/search-navigation';
import { focusAppEntry, restoreFocus } from '@/lib/focus';
import { useMotionPreference } from '@/hooks/useMotionPreference';

export default function StartMenu() {
    const reduceMotion = useMotionPreference();
    const menuRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const { isStartOpen, setStartMenuOpen, openApp, openNoteInNotepad, activeAppOrder, focusHistory, focusApp, windows, lock, resetLayout } = useOSStore(useShallow(state => ({ isStartOpen: state.isStartOpen, setStartMenuOpen: state.setStartMenuOpen, openApp: state.openApp, openNoteInNotepad: state.openNoteInNotepad, activeAppOrder: state.activeAppOrder, focusHistory: state.focusHistory, focusApp: state.focusApp, windows: state.windows, lock: state.lock, resetLayout: state.resetLayout })));
    const content = useContentStore(useShallow(state => ({ projects: state.projects, notes: state.notes, folders: state.folders, loading: state.loading, errors: state.errors, load: state.load, refresh: state.refresh })));
    const sessions = useAppSessionsStore(useShallow(state => ({ drafts: state.drafts, updateExplorer: state.updateExplorer, selectDraft: state.selectDraft })));
    const personal = useVisitorFilesStore(useShallow(state => ({ notes: state.notes, folders: state.folders, storageError: state.storageError, hydrate: state.hydrate })));
    const loadContent = content.load;
    const hydratePersonal = personal.hydrate;
    const [query, setQuery] = useState('');
    const projects = portfolioProjects(content.projects);
    const results = searchPortfolio(query, { projects, notes: [...content.notes, ...personal.notes], folders: [...content.folders, ...personal.folders], drafts: sessions.drafts });
    const searching = query.trim().length > 0;
    const recent = [...focusHistory].reverse().filter(id => activeAppOrder.includes(id)).slice(0, 4);
    useEffect(() => {
        if (!isStartOpen) return;
        const trigger = document.querySelector<HTMLElement>('[data-menu-trigger="start"]');
        const panel = menuRef.current;
        inputRef.current?.focus();
        try { hydratePersonal(); } catch { /* Personal-store errors are displayed below. */ }
        void loadContent('projects'); void loadContent('notes'); void loadContent('folders');
        const outside = (event: PointerEvent) => { if (!menuRef.current?.contains(event.target as Node) && !(event.target as HTMLElement).closest('[data-menu-trigger]')) setStartMenuOpen(false); };
        const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setStartMenuOpen(false); document.querySelector<HTMLButtonElement>('[data-menu-trigger="start"]')?.focus(); } };
        document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
        return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); if (panel?.contains(document.activeElement)) restoreFocus(trigger); };
    }, [isStartOpen, setStartMenuOpen, loadContent, hydratePersonal]);
    const activate = (result: SearchResult) => {
        openSearchResult(result, { openApp, openNote: openNoteInNotepad, updateExplorer: sessions.updateExplorer, selectDraft: sessions.selectDraft });
        setStartMenuOpen(false);
        requestAnimationFrame(() => focusAppEntry(useOSStore.getState().focusedAppId));
    };
    const launch = (id: Parameters<typeof openApp>[0], recent = false) => {
        setQuery('');
        if (recent) focusApp(id); else openApp(id);
        setStartMenuOpen(false);
        requestAnimationFrame(() => focusAppEntry(id));
    };
    return <AnimatePresence>{isStartOpen && <motion.div ref={menuRef} role="region" aria-label="Start menu" inert={!isStartOpen} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} className="fixed bottom-14 left-1/2 z-9999 flex max-h-[calc(100dvh-72px)] w-[min(540px,95vw)] -translate-x-1/2 flex-col overflow-hidden rounded-xl border os-border win11-glass-dark p-5 shadow-2xl">
        <div className="relative shrink-0"><Search className="absolute top-3 left-3 h-4 w-4 os-muted" /><input ref={inputRef} type="search" aria-label="Search portfolio" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && results[0]) { event.preventDefault(); activate(results[0]); } }} placeholder="Search apps, projects, skills, notes…" className="h-10 w-full rounded-md border os-border bg-black/30 pr-3 pl-10 text-sm outline-none focus:border-sky-400" /></div>
        <div className="min-h-0 flex-1 overflow-y-auto py-5">
            {searching ? <section aria-label="Search results"><p role="status" className="mb-3 text-xs os-muted">{results.length ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'No matching content.'}</p><div className="space-y-1">{results.map(result => <button key={`${result.kind}:${result.id}`} onClick={() => activate(result)} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[var(--os-hover)] focus-visible:bg-[var(--os-hover)]">
                {result.kind === 'app' ? <AppIcon id={result.id} className="h-5 w-5 shrink-0 os-accent" /> : result.kind === 'project' ? <Box className="h-5 w-5 shrink-0 text-indigo-400" /> : result.kind === 'folder' ? <Folder className="h-5 w-5 shrink-0 text-yellow-500" /> : <FileText className="h-5 w-5 shrink-0 os-accent" />}
                <span className="min-w-0"><span className="block truncate text-sm">{result.title}</span><span className="block truncate text-[11px] os-muted">{result.detail}</span></span>
            </button>)}</div>{Object.values(content.loading).some(Boolean) && <p role="status" className="mt-4 text-xs os-muted">Searching additional published content…</p>}{Object.values(content.errors).some(Boolean) && <p role="status" className="mt-4 text-xs text-amber-300">Some published content is unavailable. <button className="underline" onClick={() => void content.refresh('projects', 'notes', 'folders')}>Retry</button></p>}{personal.storageError && <p role="status" className="mt-3 text-xs text-amber-300">{personal.storageError}</p>}</section> : <>
                <section><h2 className="mb-4 text-xs font-semibold">Apps</h2><div className="grid grid-cols-5 gap-2">{appRegistry.map(app => <button key={app.id} onClick={() => launch(app.id)} className="flex min-w-0 flex-col items-center gap-2 rounded-lg p-2 hover:bg-[var(--os-hover)]"><AppIcon id={app.id} className={`h-6 w-6 ${app.color}`} /><span className="w-full truncate text-center text-[11px]">{app.name}</span></button>)}</div></section>
                <section className="mt-5 border-t os-border pt-4"><h2 className="mb-3 text-xs font-semibold">Recent apps</h2>{recent.length ? recent.map(id => <button key={id} onClick={() => launch(id, true)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-[var(--os-hover)]"><AppIcon id={id} className="h-4 w-4 os-accent" /><span className="truncate text-xs">{windows[id].title}</span><span className="ml-auto text-[10px] os-muted">{windows[id].isMinimized ? 'Minimized' : 'Open'}</span></button>) : <p className="text-xs os-muted">No recent apps yet.</p>}</section>
                <section className="mt-5 border-t os-border pt-4"><h2 className="mb-3 text-xs font-semibold">Featured work</h2>{projects.filter(project => project.featured).slice(0, 3).map(project => <button key={project._id} onClick={() => activate({ kind: 'project', id: project._id, title: project.name, detail: '', project })} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-xs hover:bg-[var(--os-hover)]"><Box className="h-4 w-4 text-indigo-400" />{project.name}</button>)}</section>
            </>}
        </div>
        <footer className="shrink-0 border-t os-border pt-4"><div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-xs"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/30 text-[10px]">{profileInitials}</span>{profileName}</span><div className="flex gap-1"><button aria-label="Reset window layout" title="Restore default window sizes and positions" onClick={resetLayout} className="rounded p-2 hover:bg-[var(--os-hover)]"><RotateCcw className="h-4 w-4" /></button><button aria-label="Lock portfolio" onClick={lock} className="rounded p-2 hover:bg-[var(--os-hover)]"><LogOut className="h-4 w-4" /></button></div></div><p className="mt-3 text-[10px] os-muted">Ctrl+K · Search &nbsp; Ctrl+Alt+D · Show desktop</p></footer>
    </motion.div>}</AnimatePresence>;
}
