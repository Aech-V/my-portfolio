'use client';
import { create } from 'zustand';
import { resolveWebAddress } from '@/lib/web-address';
import type { NoteItem, FolderItem } from '@/lib/content-types';

export type FileClipboard = ({ action: 'copy' | 'cut'; item: NoteItem; type: 'note' } | { action: 'copy' | 'cut'; item: FolderItem; type: 'folder' }) | null;

export interface Draft { key: string; noteId: string | null; title: string; content: string; dirty: boolean; }
export interface BrowserTab { id: string; url: string; history: string[]; historyIndex: number; iframeKey: number; }
interface Sessions {
    drafts: Draft[];
    selectedDraft: string;
    tabs: BrowserTab[];
    activeTabId: string;
    explorer: { directory: string; search: string; view: 'grid' | 'list'; sort: 'asc' | 'desc'; projectId: string | null };
    repositoryPaths: Record<string, string>;
    notepadOptions: { wordWrap: boolean; showEncoding: boolean };
}
interface SessionState extends Sessions {
    clipboard: FileClipboard;
    setClipboard: (value: FileClipboard) => void;
    isHydrated: boolean;
    storageError: string | null;
    hydrate: () => void;
    openNote: (note: { id: string | null; title: string; content: string }) => void;
    editDraft: (key: string, content: string) => void;
    selectDraft: (key: string) => void;
    markSaved: (key: string, id: string, title: string, content: string) => void;
    navigate: (url: string) => void;
    addTab: () => void;
    selectTab: (id: string) => void;
    closeTab: (id: string) => void;
    travel: (delta: number) => void;
    reloadTab: () => void;
    updateExplorer: (update: Partial<Sessions['explorer']>) => void;
    setRepositoryPath: (repo: string, path: string) => void;
    setNotepadOptions: (update: Partial<Sessions['notepadOptions']>) => void;
}
const storageKey = 'portfolio-app-sessions-v1';
const initial: Sessions = {
    drafts: [{ key: 'initial', noteId: null, title: 'Untitled', content: '', dirty: false }], selectedDraft: 'initial',
    tabs: [{ id: 'initial', url: '/start', history: ['/start'], historyIndex: 0, iframeKey: 0 }], activeTabId: 'initial',
    explorer: { directory: 'all', search: '', view: 'grid', sort: 'asc', projectId: null }, repositoryPaths: {}, notepadOptions: { wordWrap: true, showEncoding: true },
};
function snapshot(state: Sessions): Sessions {
    return { drafts: state.drafts, selectedDraft: state.selectedDraft, tabs: state.tabs, activeTabId: state.activeTabId, explorer: state.explorer, repositoryPaths: state.repositoryPaths, notepadOptions: state.notepadOptions };
}
function checkSnapshot(value: unknown): Sessions {
    const data = value as Sessions;
    if (!data || !Array.isArray(data.drafts) || !data.drafts.length || !Array.isArray(data.tabs) || !data.tabs.length) throw new Error('Invalid sessions.');
    for (const draft of data.drafts) {
        if (typeof draft.key !== 'string' || (draft.noteId !== null && typeof draft.noteId !== 'string') || typeof draft.title !== 'string' || typeof draft.content !== 'string' || typeof draft.dirty !== 'boolean') throw new Error('Invalid draft.');
    }
    for (const tab of data.tabs) {
        if (typeof tab.id !== 'string' || typeof tab.url !== 'string' || !Array.isArray(tab.history) || !Number.isInteger(tab.historyIndex) || tab.historyIndex < 0 || tab.historyIndex >= tab.history.length) throw new Error('Invalid browser session.');
        for (const url of tab.history) {
            if (typeof url !== 'string' || resolveWebAddress(url, 'https://portfolio.invalid').url !== url) throw new Error('Invalid browser address.');
        }
        if (tab.url !== tab.history[tab.historyIndex]) throw new Error('Invalid browser history.');
        tab.iframeKey = 0;
    }
    if (new Set(data.drafts.map(d => d.key)).size !== data.drafts.length || new Set(data.tabs.map(t => t.id)).size !== data.tabs.length || !data.drafts.some(d => d.key === data.selectedDraft) || !data.tabs.some(t => t.id === data.activeTabId)) throw new Error('Invalid session selection.');
    const explorer = data.explorer;
    if (!explorer || typeof explorer.directory !== 'string' || typeof explorer.search !== 'string' || !['grid', 'list'].includes(explorer.view) || !['asc', 'desc'].includes(explorer.sort) || (explorer.projectId !== null && typeof explorer.projectId !== 'string')) throw new Error('Invalid explorer session.');
    if (!data.repositoryPaths || Object.values(data.repositoryPaths).some(path => typeof path !== 'string')) throw new Error('Invalid repository session.');
    if (data.notepadOptions !== undefined && (!data.notepadOptions || typeof data.notepadOptions !== 'object' || typeof data.notepadOptions.wordWrap !== 'boolean' || typeof data.notepadOptions.showEncoding !== 'boolean')) throw new Error('Invalid Notepad preferences.');
    return snapshot({ ...data, notepadOptions: data.notepadOptions ?? initial.notepadOptions });
}

export const useAppSessionsStore = create<SessionState>((set, get) => {
    let hydrated = false;
    let canPersist = true;
    const hydrate = () => {
        if (hydrated || typeof window === 'undefined') return;
        hydrated = true;
        try {
            const raw = window.localStorage.getItem(storageKey);
            if (raw) {
                const saved = JSON.parse(raw);
                if (saved.version !== 1) throw new Error('Unsupported session version.');
                set(checkSnapshot(saved.data));
            }
        } catch {
            canPersist = false;
            set({ storageError: 'App sessions could not be restored. Existing storage is preserved; current drafts will stay in memory only.' });
        }
        set({ isHydrated: true });
    };
    const commit = (update: Partial<Sessions>) => {
        hydrate();
        if (Object.entries(update).every(([key, value]) => Object.is(get()[key as keyof Sessions], value))) return;
        set(update);
        if (!canPersist) return;
        try {
            window.localStorage.setItem(storageKey, JSON.stringify({ version: 1, data: snapshot(get()) }));
            set({ storageError: null });
        } catch {
            set({ storageError: 'Session storage is unavailable or full. Your draft is kept in memory; save a personal file before leaving.' });
        }
    };
    const changeTab = (update: Partial<BrowserTab>) => commit({ tabs: get().tabs.map(tab => tab.id === get().activeTabId ? { ...tab, ...update } : tab) });
    return {
        ...initial, clipboard: null, setClipboard: clipboard => set({ clipboard }), isHydrated: false, storageError: null, hydrate,
        openNote: note => {
            hydrate();
            const existing = note.id ? get().drafts.find(draft => draft.noteId === note.id) : undefined;
            if (existing) {
                commit({ selectedDraft: existing.key, drafts: get().drafts.map(draft => draft.key === existing.key && !draft.dirty ? { ...draft, title: note.title, content: note.content } : draft) });
            } else {
                const key = crypto.randomUUID();
                const drafts = get().drafts.filter(draft => draft.noteId || draft.dirty || draft.content);
                commit({ drafts: [...drafts, { key, noteId: note.id, title: note.title, content: note.content, dirty: false }], selectedDraft: key });
            }
        },
        editDraft: (key, content) => { hydrate(); if (get().drafts.some(draft => draft.key === key && draft.content !== content)) commit({ drafts: get().drafts.map(draft => draft.key === key ? { ...draft, content, dirty: true } : draft) }); },
        selectDraft: key => { if (get().drafts.some(d => d.key === key)) commit({ selectedDraft: key }); },
        markSaved: (key, id, title, content) => commit({ drafts: get().drafts.map(draft => draft.key === key ? { ...draft, noteId: id, title, dirty: draft.content !== content } : draft) }),
        navigate: url => {
            hydrate();
            const tab = get().tabs.find(tab => tab.id === get().activeTabId)!;
            if (tab.url === url) return;
            const history = tab.history.slice(0, tab.historyIndex + 1);
            changeTab({ url, history: [...history, url], historyIndex: history.length });
        },
        addTab: () => {
            hydrate();
            const id = crypto.randomUUID();
            commit({ tabs: [...get().tabs, { id, url: '/start', history: ['/start'], historyIndex: 0, iframeKey: 0 }], activeTabId: id });
        },
        selectTab: id => { if (get().tabs.some(tab => tab.id === id)) commit({ activeTabId: id }); },
        closeTab: id => {
            const tabs = get().tabs;
            if (tabs.length === 1) { commit({ tabs: initial.tabs, activeTabId: 'initial' }); return; }
            const remaining = tabs.filter(tab => tab.id !== id);
            if (remaining.length === tabs.length) return;
            commit({ tabs: remaining, activeTabId: get().activeTabId === id ? remaining[Math.max(0, tabs.findIndex(tab => tab.id === id) - 1)].id : get().activeTabId });
        },
        travel: delta => {
            const tab = get().tabs.find(tab => tab.id === get().activeTabId)!;
            const index = tab.historyIndex + delta;
            if (index >= 0 && index < tab.history.length) changeTab({ url: tab.history[index], historyIndex: index });
        },
        reloadTab: () => { const tab = get().tabs.find(tab => tab.id === get().activeTabId)!; changeTab({ iframeKey: tab.iframeKey + 1 }); },
        updateExplorer: update => { hydrate(); if (Object.entries(update).some(([key, value]) => get().explorer[key as keyof Sessions['explorer']] !== value)) commit({ explorer: { ...get().explorer, ...update } }); },
        setRepositoryPath: (repo, path) => { hydrate(); if (get().repositoryPaths[repo] !== path) commit({ repositoryPaths: { ...get().repositoryPaths, [repo]: path } }); },
        setNotepadOptions: update => { hydrate(); if (Object.entries(update).some(([key, value]) => get().notepadOptions[key as keyof Sessions['notepadOptions']] !== value)) commit({ notepadOptions: { ...get().notepadOptions, ...update } }); },
    };
});
