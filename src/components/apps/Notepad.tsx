'use client';
import { useShallow } from 'zustand/react/shallow';

import { useState, useEffect, useCallback } from 'react';
import { useOSStore } from '@/store/useOSStore';
import { useVisitorFilesStore } from '@/store/useVisitorFilesStore';
import { isVisitorFile } from '@/lib/visitor-files';
import { useAppSessionsStore } from '@/store/useAppSessionsStore';
import FileNameDialog from '@/components/os/FileNameDialog';
import MenuButton from '@/components/os/ActionMenu';
import { Save, FilePlus } from 'lucide-react';

export default function Notepad() {
    const { updateAppTitle, openNoteInNotepad, isMobile, closeApp } = useOSStore(useShallow(state => ({ updateAppTitle: state.updateAppTitle, openNoteInNotepad: state.openNoteInNotepad, isMobile: state.isMobile, closeApp: state.closeApp })));
    const drafts = useAppSessionsStore(state => state.drafts);
    const selectedDraft = useAppSessionsStore(state => state.selectedDraft);
    const editDraft = useAppSessionsStore(state => state.editDraft);
    const selectDraft = useAppSessionsStore(state => state.selectDraft);
    const markSaved = useAppSessionsStore(state => state.markSaved);
    const sessionError = useAppSessionsStore(state => state.storageError);
    const draft = drafts.find(item => item.key === selectedDraft) ?? drafts[0];
    const { content, title, noteId, dirty: isDirty } = draft;
    const [saveAs, setSaveAs] = useState<{ forceNew: boolean } | null>(null);
    const [statusMsg, setStatusMsg] = useState('Drafts are restored on this device.');
    const options = useAppSessionsStore(state => state.notepadOptions);
    const setOptions = useAppSessionsStore(state => state.setNotepadOptions);
    const wordWrap = options.wordWrap;
    const showStatusBar = options.showEncoding;
    const savePersonalNote = useVisitorFilesStore(state => state.saveNote);
    const hydratePersonalFiles = useVisitorFilesStore(state => state.hydrate);
    const storageError = useVisitorFilesStore(state => state.storageError);
    const isPublished = Boolean(noteId && !isVisitorFile(noteId));
    useEffect(() => {
        updateAppTitle('notepad', `${isDirty ? '*' : ''}${title} - Notepad`);
    }, [title, isDirty, updateAppTitle]);
    useEffect(() => {
        try { hydratePersonalFiles(); } catch { /* A storage error is shown below. */ }
    }, [hydratePersonalFiles]);
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => editDraft(draft.key, e.target.value);
    const saveWithTitle = useCallback((name: string, forceNew: boolean) => {
        const saveTitle = name.trim();
        try {
            const existing = useVisitorFilesStore.getState().notes.find(note => note._id === noteId);
            const id = !forceNew && existing ? existing._id : `local-${crypto.randomUUID()}`;
            savePersonalNote({ _id: id, title: saveTitle, content, parentId: existing?.parentId ?? 'documents', updatedAt: new Date().toISOString() });
            markSaved(draft.key, id, saveTitle, content);
            setStatusMsg('Saved on this device.');
            return true;
        } catch (error) {
            setStatusMsg(error instanceof Error ? error.message : 'Could not save. Your draft has not been changed.');
            return false;
        }
    }, [noteId, content, savePersonalNote, markSaved, draft.key]);
    const handleSave = useCallback((forceNew: boolean = false) => {
        if (forceNew || isPublished || !noteId) setSaveAs({ forceNew });
        else saveWithTitle(title, forceNew);
    }, [isPublished, noteId, title, saveWithTitle]);
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const state = useOSStore.getState();
            if (!e.defaultPrevented && !(e.target instanceof HTMLElement && e.target.closest('dialog')) && !state.isLocked && !state.windows.notepad.isMinimized && state.focusedAppId === 'notepad' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                e.preventDefault(); handleSave(e.shiftKey);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleSave]);
    return (
        <div className="flex flex-col h-full w-full overflow-y-auto os-surface os-text font-sans">
            
            {/* ANDROID MOBILE HEADER */}
            {isMobile && (
                <div className="flex items-center justify-between h-14 os-toolbar border-b os-border px-4 shrink-0 select-none">
                    <span className="font-medium text-sm os-text truncate mr-4">
                        {isDirty ? `*${title}` : title}
                    </span>
                    <div className="flex items-center gap-5">
                        <button aria-label="New note" onClick={() => openNoteInNotepad({ id: null, title: 'Untitled', content: '' })} className="h-11 w-11 flex items-center justify-center os-muted hover:os-text transition-colors">
                            <FilePlus className="h-5 w-5" />
                        </button>
                        <button aria-label="Save note" onClick={() => handleSave(false)} className="h-11 w-11 flex items-center justify-center os-accent hover:text-sky-300 transition-colors">
                            <Save className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            )}

            <nav aria-label="Notepad commands" className="flex min-h-11 shrink-0 items-center gap-1 border-b os-border os-toolbar px-2 text-sm">
                <MenuButton label="File" className="min-h-11 rounded px-3 hover:bg-[var(--os-hover)]" items={[
                    {label:'New note',action:()=>openNoteInNotepad({id:null,title:'Untitled',content:''})},
                    {label:'Save',action:()=>handleSave(false),hint:'Ctrl+S'}, {label:'Save as',action:()=>handleSave(true),hint:'Ctrl+Shift+S'},
                    {label:'Close Notepad',action:()=>closeApp('notepad')},
                ]} />
                {!isMobile && <MenuButton label="Edit" className="min-h-11 rounded px-3 hover:bg-[var(--os-hover)]" items={['Undo','Cut','Copy','Paste'].map(label=>({label,disabled:true,hint:'Use the text editor’s native keyboard shortcuts',action:()=>{}}))} />}
                <MenuButton label="View" className="min-h-11 rounded px-3 hover:bg-[var(--os-hover)]" items={[
                    {label:'Word wrap',checked:wordWrap,action:()=>setOptions({wordWrap:!wordWrap})},
                    {label:'Encoding indicator',checked:showStatusBar,action:()=>setOptions({showEncoding:!showStatusBar})},
                ]} />
            </nav>

            <p className="shrink-0 px-4 py-2 text-[11px] os-muted border-b os-border">{isPublished ? 'Published document. Save creates a personal copy.' : 'Personal note · stored only on this device'}</p>

            <label className="flex items-center gap-2 px-4 py-2 text-xs border-b os-border">
                Open notes and drafts
                <select aria-label="Open notes and drafts" value={selectedDraft} onChange={event => selectDraft(event.target.value)} className="flex-1 min-w-0 os-toolbar rounded px-2 py-1">
                    {drafts.map(item => <option key={item.key} value={item.key}>{item.dirty ? '* ' : ''}{item.title}</option>)}
                </select>
            </label>
            {/* TEXT EDITOR CANVAS */}
            <textarea
                data-focus-entry aria-label="Note content" maxLength={100_000}
                value={content}
                onChange={handleChange}
                spellCheck={false}
                wrap={wordWrap ? 'soft' : 'off'}
                className="min-h-16 flex-1 w-full p-4 bg-transparent resize-none outline-none font-mono text-[14px] leading-relaxed os-text placeholder:text-[var(--os-muted)] overflow-y-auto"
                placeholder="Start typing..."
            />

            {saveAs && <FileNameDialog title={isPublished ? "Save a personal copy" : "Save personal note"} initialValue={title} maxLength={200} error={storageError ?? sessionError ?? statusMsg} onSubmit={name => saveWithTitle(name, saveAs.forceNew)} onCancel={() => setSaveAs(null)} />}

            {/* Save feedback is visible on both desktop and mobile. */}
            <div role="status" className="flex items-center justify-between min-h-7 os-toolbar border-t os-border px-4 text-[10px] os-muted select-none shrink-0">
                    {showStatusBar && <span>UTF-8</span>}
                    <span>{storageError ?? sessionError ?? statusMsg}</span>
                </div>
        </div>
    );
}
