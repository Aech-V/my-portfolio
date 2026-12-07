'use client';
import { useShallow } from 'zustand/react/shallow';
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useContentStore } from '@/store/useContentStore';
import { useVisitorFilesStore } from '@/store/useVisitorFilesStore';
import { useAppSessionsStore } from '@/store/useAppSessionsStore';
import { useOSStore } from '@/store/useOSStore';
import { portfolioProjects } from '@/data/curated-projects';
import { searchPortfolio, type SearchResult } from '@/lib/portfolio-search';
import { openSearchResult } from '@/lib/search-navigation';
export default function MobileSearch() {
    const [query, setQuery] = useState('');
    const content = useContentStore(useShallow(state => ({ projects: state.projects, notes: state.notes, folders: state.folders, errors: state.errors, load: state.load, refresh: state.refresh })));
    const personal = useVisitorFilesStore(useShallow(state => ({ notes: state.notes, folders: state.folders, storageError: state.storageError, hydrate: state.hydrate })));
    const sessions = useAppSessionsStore(useShallow(state => ({ drafts: state.drafts, updateExplorer: state.updateExplorer, selectDraft: state.selectDraft })));
    const load = content.load;
    const hydrate = personal.hydrate;
    useEffect(() => { void load('projects'); void load('notes'); void load('folders'); try { hydrate(); } catch { /* Displayed below. */ } }, [load, hydrate]);
    const results = searchPortfolio(query, { projects: portfolioProjects(content.projects), notes: [...content.notes, ...personal.notes], folders: [...content.folders, ...personal.folders], drafts: sessions.drafts });
    const activate = (result: SearchResult) => { const os = useOSStore.getState(); openSearchResult(result, { openApp: os.openApp, openNote: os.openNoteInNotepad, updateExplorer: sessions.updateExplorer, selectDraft: sessions.selectDraft }); };
    return <section aria-label="Portfolio search" className="space-y-3"><form onSubmit={event => { event.preventDefault(); if (results[0]) activate(results[0]); }} className="flex min-h-12 items-center gap-3 rounded-xl border os-border os-panel px-4"><Search className="h-5 w-5 shrink-0" aria-hidden="true" /><input aria-label="Search portfolio" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search projects, skills, notes…" className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none" /></form>
        {query.trim() && <><p role="status" className="text-sm os-muted">{results.length ? `${results.length} results` : 'No matching content.'}</p><div className="space-y-2">{results.map(result => <button key={`${result.kind}:${result.id}`} onClick={() => activate(result)} className="w-full rounded-xl border os-border os-panel p-3 text-left"><span className="block text-sm font-medium">{result.title}</span><span className="block text-xs os-muted">{result.detail}</span></button>)}</div></>}
        {Object.values(content.errors).some(Boolean) && <p role="status" className="text-sm os-warning">Some published content is unavailable. <button onClick={() => void content.refresh('projects','notes','folders')} className="underline">Retry</button></p>}{personal.storageError && <p role="alert" className="text-sm os-warning">{personal.storageError}</p>}
    </section>;
}
