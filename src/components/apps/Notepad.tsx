'use client';

import { useState, useEffect } from 'react';
import { useOSStore } from '@/store/useOSStore';
import { Save, FilePlus } from 'lucide-react';

export default function Notepad() {
    const { updateAppTitle, activeNote, openNoteInNotepad, isMobile } = useOSStore();
    
    const [content, setContent] = useState('');
    const [title, setTitle] = useState('Untitled');
    const [noteId, setNoteId] = useState<string | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [statusMsg, setStatusMsg] = useState('Windows (CRLF)');

    useEffect(() => {
        if (activeNote) {
            setContent(activeNote.content);
            setTitle(activeNote.title);
            setNoteId(activeNote.id);
            setIsDirty(false);
        } else {
            setContent('');
            setTitle('Untitled');
            setNoteId(null);
        }
    }, [activeNote]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setContent(e.target.value);
        if (!isDirty) {
            setIsDirty(true);
            updateAppTitle('notepad', `*${title} - Notepad`);
        }
    };

    const handleSave = async (forceNew: boolean = false) => {
        let saveTitle = title;
        if (forceNew || (!noteId && title === 'Untitled')) {
            const userInput = window.prompt('Enter file name:', title);
            if (userInput === null) return;
            saveTitle = userInput.trim() || 'Untitled';
            setTitle(saveTitle);
        }

        setStatusMsg('Saving to disk...');
        const isUpdating = noteId && !forceNew;
        const method = isUpdating ? 'PUT' : 'POST';
        const payload = isUpdating
            ? { id: noteId, title: saveTitle, content }
            : { title: saveTitle, content };

        try {
            const res = await fetch('/api/notes', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const result = await res.json();

            if (result.success) {
                setIsDirty(false);
                updateAppTitle('notepad', `${saveTitle} - Notepad`);
                setStatusMsg('Saved successfully.');
                setNoteId(result.data._id);
                openNoteInNotepad({ id: result.data._id, title: saveTitle, content });
                setTimeout(() => setStatusMsg('Windows (CRLF)'), 3000);
            } else {
                setStatusMsg('Error saving file.');
            }
        } catch (error) {
            setStatusMsg('Network Error.');
        }
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                handleSave(e.shiftKey);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [content, title, noteId, isDirty]);

    return (
        <div className="flex flex-col h-full w-full bg-[#1e1e1e] text-white/90 font-sans">
            
            {/* ANDROID MOBILE HEADER */}
            {isMobile && (
                <div className="flex items-center justify-between h-14 bg-[#202020] border-b border-white/5 px-4 shrink-0 select-none">
                    <span className="font-medium text-sm text-white/90 truncate mr-4">
                        {isDirty ? `*${title}` : title}
                    </span>
                    <div className="flex items-center gap-5">
                        <button onClick={() => openNoteInNotepad({ id: null, title: 'Untitled', content: '' })} className="text-white/60 hover:text-white transition-colors">
                            <FilePlus className="h-5 w-5" />
                        </button>
                        <button onClick={() => handleSave(false)} className="text-sky-400 hover:text-sky-300 transition-colors">
                            <Save className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            )}

            {/* WINDOWS DESKTOP HEADER */}
            {!isMobile && (
                <div className="flex items-center h-8 bg-[#202020] border-b border-white/5 px-2 text-xs select-none shrink-0">
                    <div className="relative group">
                        <button className="px-3 py-1 hover:bg-white/10 rounded transition-colors cursor-default">File</button>
                        <div className="absolute top-full left-0 hidden group-hover:flex flex-col w-56 bg-[#2d2d2d] border border-white/10 rounded shadow-2xl py-1 z-50">
                            <button onClick={() => openNoteInNotepad({ id: null, title: 'Untitled', content: '' })} className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white transition-colors">
                                New <span className="float-right opacity-50">Ctrl+N</span>
                            </button>
                            <button onClick={() => handleSave(false)} className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white transition-colors">
                                Save <span className="float-right opacity-50">Ctrl+S</span>
                            </button>
                            <button onClick={() => handleSave(true)} className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white transition-colors">
                                Save As... <span className="float-right opacity-50">Ctrl+Shift+S</span>
                            </button>
                            <div className="h-px bg-white/10 my-1"></div>
                            <button onClick={() => {}} className="px-4 py-1.5 text-left hover:bg-red-500 hover:text-white transition-colors">Exit</button>
                        </div>
                    </div>
                    <div className="relative group">
                        <button className="px-3 py-1 hover:bg-white/10 rounded transition-colors cursor-default">Edit</button>
                        <div className="absolute top-full left-0 hidden group-hover:flex flex-col w-48 bg-[#2d2d2d] border border-white/10 rounded shadow-2xl py-1 z-50 text-white/50">
                            <button className="px-4 py-1.5 text-left hover:bg-white/5 transition-colors cursor-not-allowed">Undo <span className="float-right opacity-50">Ctrl+Z</span></button>
                            <div className="h-px bg-white/10 my-1"></div>
                            <button className="px-4 py-1.5 text-left hover:bg-white/5 transition-colors cursor-not-allowed">Cut <span className="float-right opacity-50">Ctrl+X</span></button>
                            <button className="px-4 py-1.5 text-left hover:bg-white/5 transition-colors cursor-not-allowed">Copy <span className="float-right opacity-50">Ctrl+C</span></button>
                            <button className="px-4 py-1.5 text-left hover:bg-white/5 transition-colors cursor-not-allowed">Paste <span className="float-right opacity-50">Ctrl+V</span></button>
                        </div>
                    </div>
                    <div className="relative group">
                        <button className="px-3 py-1 hover:bg-white/10 rounded transition-colors cursor-default">View</button>
                        <div className="absolute top-full left-0 hidden group-hover:flex flex-col w-48 bg-[#2d2d2d] border border-white/10 rounded shadow-2xl py-1 z-50">
                            <button className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white transition-colors flex justify-between items-center">
                                Word Wrap <span className="text-sky-400">✓</span>
                            </button>
                            <button className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white transition-colors flex justify-between items-center">
                                Status Bar <span className="text-sky-400">✓</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TEXT EDITOR CANVAS */}
            <textarea
                value={content}
                onChange={handleChange}
                spellCheck={false}
                className="flex-1 w-full p-4 bg-transparent resize-none outline-none font-mono text-[14px] leading-relaxed text-white/90 placeholder-white/30 overflow-y-auto"
                placeholder="Start typing..."
            />

            {/* WINDOWS DESKTOP STATUS BAR - Hidden on Mobile */}
            {!isMobile && (
                <div className="flex items-center justify-between h-7 bg-[#202020] border-t border-white/5 px-4 text-[10px] text-white/50 select-none shrink-0">
                    <span>UTF-8</span>
                    <span>{statusMsg}</span>
                </div>
            )}
        </div>
    );
}