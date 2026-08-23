'use client';

import { useState, useEffect, useRef } from 'react';
import { useOSStore } from '@/store/useOSStore';
import {
    Folder as FolderIcon, ChevronRight, Monitor, ExternalLink, HardDrive,
    Loader2, FileText, Trash2, Scissors, Copy, ClipboardPaste,
    Search, LayoutList, Grid as GridIcon, ArrowLeft, ArrowRight, ArrowUp, Check, Edit2, FolderPlus, FolderOpen, Box, MoreVertical
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

interface ProjectItem { _id: string; name: string; description: string; techStack?: string[]; features?: string[]; liveUrl?: string; githubUrl?: string; documentationId?: string; category: string; }
interface NoteItem { _id: string; title: string; content: string; parentId: string; updatedAt: string; }
interface FolderItem { _id: string; name: string; parentId: string; isSystem: boolean; }

export default function FileExplorer() {
    const { openNoteInNotepad, openApp, setBrowserUrl, setGithubRepoUrl, isMobile } = useOSStore();
    const handleOpenInBrowser = (url: string) => {
        setBrowserUrl(url);
        openApp('browser');
    };
    const [activeTab, setActiveTab] = useState<string>('all');
    const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [notes, setNotes] = useState<NoteItem[]>([]);
    const [folders, setFolders] = useState<FolderItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
    const [clipboard, setClipboard] = useState<{ action: 'copy' | 'cut', item: any, type: 'note' | 'folder' } | null>(null);
    const [statusMessage, setStatusMessage] = useState('Network Drive Connected');
    const [contextMenu, setContextMenu] = useState<{ visible: boolean; x: number; y: number; targetId: string | null; targetType: 'note' | 'project' | 'folder' | 'system' | 'empty'; } | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [projRes, notesRes, foldRes] = await Promise.all([fetch('/api/projects'), fetch('/api/notes'), fetch('/api/folders')]);
                const projData = await projRes.json();
                const notesData = await notesRes.json();
                const foldData = await foldRes.json();
                if (projData.success) setProjects(projData.data);
                if (notesData.success) setNotes(notesData.data);
                if (foldData.success) setFolders(foldData.data);
            } catch (error) {
                setStatusMessage('Failed to load filesystem.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleWorkspaceClick = () => { setSelectedFileId(null); setContextMenu(null); };

    const handleRightClick = (e: React.MouseEvent, id: string | null, type: 'note' | 'project' | 'folder' | 'system' | 'empty') => {
        e.preventDefault(); e.stopPropagation();
        if (id) setSelectedFileId(id);
        let x = e.clientX; let y = e.clientY;
        if (x + 220 > window.innerWidth) x = window.innerWidth - 230;
        if (y + 280 > window.innerHeight) y = window.innerHeight - 290;
        setContextMenu({ visible: true, x, y, targetId: id, targetType: type });
    };

    const handleCreateFolder = async () => {
        const name = window.prompt('Enter folder name:', 'New Folder');
        if (!name || name.trim() === '') return;
        const parentId = activeTab === 'all' ? 'root' : activeTab;
        try {
            setStatusMessage('Creating folder...');
            const res = await fetch('/api/folders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.trim(), parentId }) });
            const result = await res.json();
            if (result.success) {
                setFolders([...folders, result.data]);
                setStatusMessage('Folder created.');
            }
        } catch (error) { setStatusMessage('Error creating folder.'); }
        setContextMenu(null);
    };

    const handleCopy = () => {
        const note = notes.find(n => n._id === selectedFileId);
        const folder = folders.find(f => f._id === selectedFileId);
        if (note) { setClipboard({ action: 'copy', item: note, type: 'note' }); setStatusMessage(`Copied Note.`); }
        else if (folder) { setClipboard({ action: 'copy', item: folder, type: 'folder' }); setStatusMessage(`Copied Folder.`); }
        setContextMenu(null);
    };

    const handleCut = () => {
        const note = notes.find(n => n._id === selectedFileId);
        const folder = folders.find(f => f._id === selectedFileId);
        if (note) { setClipboard({ action: 'cut', item: note, type: 'note' }); setStatusMessage(`Cut Note.`); }
        else if (folder) { setClipboard({ action: 'cut', item: folder, type: 'folder' }); setStatusMessage(`Cut Folder.`); }
        setContextMenu(null);
    };

    const handlePaste = async () => {
        if (!clipboard) return;
        const parentId = activeTab === 'all' ? 'root' : activeTab;
        setStatusMessage('Pasting item...');
        try {
            if (clipboard.type === 'note') {
                const newTitle = clipboard.action === 'copy' ? `${clipboard.item.title} - Copy` : clipboard.item.title;
                const res = await fetch('/api/notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: newTitle, content: clipboard.item.content }) });
                const result = await res.json();
                if (result.success) setNotes([result.data, ...notes]);
                if (clipboard.action === 'cut') {
                    await fetch(`/api/notes?id=${clipboard.item._id}`, { method: 'DELETE' });
                    setNotes(prev => prev.filter(n => n._id !== clipboard.item._id));
                    setClipboard(null);
                }
            } else if (clipboard.type === 'folder') {
                const newName = clipboard.action === 'copy' ? `${clipboard.item.name} - Copy` : clipboard.item.name;
                if (clipboard.action === 'cut') {
                    const res = await fetch('/api/folders', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: clipboard.item._id, name: newName, parentId }) });
                    const result = await res.json();
                    if (result.success) {
                        setFolders(folders.map(f => f._id === result.data._id ? result.data : f));
                        setClipboard(null);
                    }
                } else {
                    const res = await fetch('/api/folders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName, parentId }) });
                    const result = await res.json();
                    if (result.success) setFolders([...folders, result.data]);
                }
            }
            setStatusMessage('Paste successful.');
        } catch (error) { setStatusMessage('Error pasting item.'); }
        setContextMenu(null);
    };

    const handleRename = async () => {
        const note = notes.find(n => n._id === selectedFileId);
        const folder = folders.find(f => f._id === selectedFileId);
        if (note) {
            const newName = window.prompt('Rename file:', note.title);
            if (newName && newName !== note.title) {
                const res = await fetch('/api/notes', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: note._id, title: newName.trim(), content: note.content }) });
                const result = await res.json();
                if (result.success) setNotes(notes.map(n => n._id === note._id ? result.data : n));
            }
        } else if (folder) {
            const newName = window.prompt('Rename folder:', folder.name);
            if (newName && newName !== folder.name) {
                const res = await fetch('/api/folders', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: folder._id, name: newName.trim(), parentId: folder.parentId }) });
                const result = await res.json();
                if (result.success) setFolders(folders.map(f => f._id === folder._id ? result.data : f));
            }
        }
        setContextMenu(null);
    };

    const handleDeleteTopBar = async () => {
        if (!selectedFileId) return;
        const note = notes.find(n => n._id === selectedFileId);
        const folder = folders.find(f => f._id === selectedFileId);
        if (note) {
            if (window.confirm(`Delete ${note.title}?`)) {
                await fetch(`/api/notes?id=${selectedFileId}`, { method: 'DELETE' });
                setNotes(notes.filter(n => n._id !== selectedFileId));
            }
        } else if (folder) {
            if (window.confirm(`Delete folder '${folder.name}'?`)) {
                await fetch(`/api/folders?id=${selectedFileId}`, { method: 'DELETE' });
                setFolders(folders.filter(f => f._id !== selectedFileId));
            }
        }
        setSelectedFileId(null); setContextMenu(null);
    };

    const sortAlphabetically = (a: any, b: any) => {
        const nameA = (a.name || a.title || '').toLowerCase();
        const nameB = (b.name || b.title || '').toLowerCase();
        return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
    };

    const currentParentId = activeTab === 'all' ? 'root' : activeTab;

    // --- 1. Map all project documentation IDs so we can hide them ---
    const projectDocIds = projects.map(p => p.documentationId).filter(Boolean);

    const displayFolders = folders.filter(f => f.parentId === currentParentId && f.name.toLowerCase().includes(searchQuery.toLowerCase())).sort(sortAlphabetically);

    // --- 2. Filter Notes (Hiding documentation files from plain sight) ---
    const displayNotes = notes.filter(n => {
        if (projectDocIds.includes(n._id)) return false; // Hides project documentation files!

        const noteParent = n.parentId || 'documents';
        const isMatch = activeTab === 'documents' ? noteParent === 'documents' : noteParent === currentParentId;
        return isMatch && n.title.toLowerCase().includes(searchQuery.toLowerCase());
    }).sort(sortAlphabetically);

    // --- 3. Filter Projects (Matching to specific folders) ---
    const displayProjects = !selectedProject ? projects.filter(p => {
        const projParent = p.category || 'root';
        return projParent === currentParentId && p.name.toLowerCase().includes(searchQuery.toLowerCase());
    }).sort(sortAlphabetically) : [];

    const navigateToRoot = () => { setActiveTab('all'); setSelectedProject(null); setSearchQuery(''); setSelectedFileId(null); };

    const getActiveFolderName = () => {
        if (activeTab === 'all') return 'This PC';
        if (activeTab === 'documents') return 'Documents';
        const folder = folders.find(f => f._id === activeTab);
        return folder ? folder.name : 'Unknown';
    };

    return (
        <div className="flex flex-col h-full w-full bg-[#191919] select-none text-xs font-normal text-white/90 font-sans" onClick={handleWorkspaceClick}>

            {/* DESKTOP TOOLBAR - Hidden on Mobile */}
            {!isMobile && (
                <div className="h-12 w-full bg-[#202020] border-b border-white/5 flex items-center px-2 gap-4 text-white/70 relative z-40 shrink-0">
                    <div className="flex items-center gap-1 border-r border-white/10 pr-4">
                        <button onClick={handleCut} disabled={!selectedFileId} className="p-2 hover:bg-white/10 rounded transition-colors disabled:opacity-30"><Scissors className="h-4 w-4" /></button>
                        <button onClick={handleCopy} disabled={!selectedFileId} className="p-2 hover:bg-white/10 rounded transition-colors disabled:opacity-30"><Copy className="h-4 w-4" /></button>
                        <button onClick={handlePaste} disabled={!clipboard} className="p-2 hover:bg-white/10 rounded transition-colors disabled:opacity-30"><ClipboardPaste className="h-4 w-4" /></button>
                        <button onClick={handleDeleteTopBar} disabled={!selectedFileId} className="p-2 hover:bg-white/10 rounded transition-colors disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <div className="flex items-center gap-1 border-r border-white/10 pr-4">
                        <button onClick={handleCreateFolder} className="flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 rounded transition-colors"><FolderPlus className="h-4 w-4" /><span>New</span></button>
                        <div className="relative group">
                            <button className="flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 rounded transition-colors"><LayoutList className="h-4 w-4" /><span>Sort</span></button>
                            <div className="absolute top-full left-0 hidden group-hover:flex flex-col w-48 bg-[#2d2d2d] border border-white/10 rounded shadow-2xl py-1 z-50">
                                <button onClick={() => setSortOrder('asc')} className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white flex justify-between">A to Z {sortOrder === 'asc' && <Check className="h-3.5 w-3.5" />}</button>
                                <button onClick={() => setSortOrder('desc')} className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white flex justify-between">Z to A {sortOrder === 'desc' && <Check className="h-3.5 w-3.5" />}</button>
                            </div>
                        </div>
                        <div className="relative group">
                            <button className="flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 rounded transition-colors"><GridIcon className="h-4 w-4" /><span>View</span></button>
                            <div className="absolute top-full left-0 hidden group-hover:flex flex-col w-48 bg-[#2d2d2d] border border-white/10 rounded shadow-2xl py-1 z-50">
                                <button onClick={() => setViewMode('grid')} className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white flex justify-between">Large Icons {viewMode === 'grid' && <Check className="h-3.5 w-3.5" />}</button>
                                <button onClick={() => setViewMode('list')} className="px-4 py-1.5 text-left hover:bg-sky-500 hover:text-white flex justify-between">Details List {viewMode === 'list' && <Check className="h-3.5 w-3.5" />}</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-1 overflow-hidden relative z-0">
                {/* DESKTOP SIDEBAR - Hidden on Mobile */}
                {!isMobile && (
                    <aside className="w-48 border-r border-white/5 bg-[#202020]/40 p-2 hidden sm:flex flex-col gap-1 text-[11px]">
                        <div className="flex items-center gap-2 px-2 py-1.5 rounded cursor-default text-white/50 mb-1">
                            <Monitor className="h-3.5 w-3.5" /><span className="font-semibold tracking-wide text-[9px] uppercase">Quick Access</span>
                        </div>
                        <div className="flex flex-col">
                            <button onClick={navigateToRoot} className={`flex items-center gap-1.5 px-2 py-1.5 rounded text-left transition-colors ${activeTab === 'all' ? 'bg-white/10 text-white font-medium' : 'hover:bg-white/5 text-white/70'}`}>
                                <ChevronRight className={`h-3 w-3 transition-transform ${activeTab !== 'none' ? 'rotate-90' : ''}`} />
                                <HardDrive className="h-4 w-4 text-sky-400" />
                                <span className="text-xs">This PC</span>
                            </button>
                            <div className="flex flex-col ml-3.5 pl-2 border-l border-white/10 mt-0.5 gap-0.5">
                                <button onClick={() => { setActiveTab('documents'); setSelectedFileId(null); }} className={`flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors ${activeTab === 'documents' ? 'bg-white/10 text-white font-medium' : 'hover:bg-white/5 text-white/70'}`}>
                                    <FileText className="h-4 w-4 text-sky-400" />
                                    <span>Documents</span>
                                </button>
                                {folders.filter(f => f.parentId === 'root').sort(sortAlphabetically).map(folder => (
                                    <button key={folder._id} onClick={() => { setActiveTab(folder._id); setSelectedFileId(null); }} className={`flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors ${activeTab === folder._id ? 'bg-white/10 text-white font-medium' : 'hover:bg-white/5 text-white/70'}`}>
                                        <FolderIcon className="h-4 w-4 text-yellow-500" />
                                        <span className="truncate w-full">{folder.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>
                )}

                <div className="flex-1 flex flex-col h-full bg-[#1e1e1e]">
                    {/* BREADCRUMB BAR - Responsive */}
                    <div className={`w-full border-b border-white/5 flex items-center px-3 gap-3 shrink-0 ${isMobile ? 'h-14 bg-[#191919]' : 'h-12 bg-[#1e1e1e]'}`}>
                        <button onClick={navigateToRoot} disabled={activeTab === 'all'} className="p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-30">
                            <ArrowLeft className="h-5 w-5 text-white/70" />
                        </button>

                        <div className="flex-1 flex items-center h-8 bg-[#2d2d2d] border border-white/10 rounded-lg px-3 text-white/80 gap-2 cursor-text">
                            {!isMobile && <Monitor className="h-3.5 w-3.5 text-sky-400" />}
                            <span onClick={navigateToRoot} className="font-medium text-sm hover:text-sky-400 cursor-pointer transition-colors">Storage</span>
                            {activeTab !== 'all' && (
                                <><ChevronRight className="h-3.5 w-3.5 opacity-50" /><span className="capitalize truncate">{getActiveFolderName()}</span></>
                            )}
                        </div>

                        {!isMobile && (
                            <div className="w-56 h-8 bg-[#2d2d2d] border border-white/10 rounded-lg flex items-center px-3 text-white/50">
                                <Search className="h-3.5 w-3.5 mr-2" />
                                <input type="text" placeholder={`Search`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent w-full outline-none text-white/90" />
                            </div>
                        )}
                    </div>

                    {/* MAIN DIRECTORY VIEW */}
                    <div className="flex-1 overflow-auto p-4 no-scrollbar relative" onContextMenu={(e) => !isMobile && handleRightClick(e, null, 'empty')}>
                        {isLoading ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/50"><Loader2 className="h-6 w-6 animate-spin text-sky-400" /></div>
                        ) : selectedProject ? (
                            // PROJECT INSPECTOR
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 text-sm text-white/80 pb-20">
                                <button onClick={() => setSelectedProject(null)} className="mb-6 flex items-center gap-2 text-white/50 hover:text-white transition-colors bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
                                    <ArrowLeft className="h-4 w-4" /> Back to Directory
                                </button>
                                <h2 className="text-2xl font-bold text-white tracking-wide mb-2">{selectedProject.name}</h2>
                                <p className="text-white/60 leading-relaxed max-w-2xl mb-6">{selectedProject.description}</p>

                                <div className="flex flex-wrap gap-2 mb-6">
                                    {selectedProject.techStack?.map(tech => (
                                        <span key={tech} className="bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-mono px-3 py-1 rounded uppercase">{tech}</span>
                                    ))}
                                </div>

                                {selectedProject.features && selectedProject.features.length > 0 && (
                                    <div className="mb-8 p-5 rounded-xl bg-black/20 border border-white/5">
                                        <h4 className="font-semibold text-sky-400 mb-3 text-xs uppercase tracking-wider">Engineering Highlights</h4>
                                        <ul className="list-disc pl-4 space-y-2 text-white/70">
                                            {selectedProject.features.map((feature, idx) => (
                                                <li key={idx} className="leading-relaxed">{feature}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <div className={`flex gap-3 border-t border-white/5 pt-6 ${isMobile ? 'flex-col' : 'items-center'}`}>
                                    {selectedProject.liveUrl && (
                                        <button onClick={() => handleOpenInBrowser(selectedProject.liveUrl!)} className="flex justify-center items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-medium px-5 py-2.5 rounded-lg transition-colors">
                                            <ExternalLink className="h-4 w-4" /> <span>Launch Project</span>
                                        </button>
                                    )}
                                    {selectedProject.githubUrl && (
                                        <button onClick={() => { setGithubRepoUrl(selectedProject.githubUrl!); openApp('githubViewer'); }} className="flex justify-center items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium px-5 py-2.5 rounded-lg transition-colors">
                                            <FaGithub className="h-4 w-4" /> <span>Source Repository</span>
                                        </button>
                                    )}
                                    {selectedProject.documentationId && (
                                        <button onClick={async () => {
                                            try {
                                                const noteRes = await fetch(`/api/notes`);
                                                const noteData = await noteRes.json();
                                                if (noteData.success) {
                                                    const match = noteData.data.find((n: any) => n._id === selectedProject.documentationId);
                                                    if (match) openNoteInNotepad({ id: match._id, title: match.title, content: match.content });
                                                }
                                            } catch { setStatusMessage('Error mounting linked note module.'); }
                                        }}
                                            className={`flex justify-center items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2.5 rounded-lg transition-colors ${!isMobile && 'ml-auto'}`}
                                        >
                                            <FileText className="h-4 w-4" /> <span>Open Documentation</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // FILE GRID / LIST
                            <div className={!isMobile && viewMode === 'grid' ? "grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-4" : "flex flex-col gap-2 pb-24"}>

                                {activeTab === 'all' && searchQuery === '' && (
                                    <div onClick={() => isMobile ? setActiveTab('documents') : setSelectedFileId('documents')} onDoubleClick={() => !isMobile && setActiveTab('documents')} className={`relative flex items-center p-3 border rounded-xl transition-all gap-4 cursor-default ${!isMobile && viewMode === 'grid' ? 'flex-col justify-start h-28 text-center' : 'flex-row bg-white/5 hover:bg-white/10 border-white/5'}`}>
                                        <FileText className={`${!isMobile && viewMode === 'grid' ? 'h-12 w-12 mt-1' : 'h-8 w-8'} text-sky-400 shrink-0`} />
                                        <div className="flex-1 flex flex-col items-start min-w-0">
                                            <span className="font-semibold text-sm text-white/90 truncate w-full">Documents</span>
                                            {isMobile && <span className="text-[10px] text-white/40">System Folder</span>}
                                        </div>
                                        {isMobile && <button onClick={(e) => handleRightClick(e, 'documents', 'system')} className="p-2 shrink-0 opacity-50"><MoreVertical className="h-5 w-5" /></button>}
                                    </div>
                                )}

                                {displayFolders.map(folder => (
                                    <div key={folder._id} onClick={() => isMobile ? setActiveTab(folder._id) : setSelectedFileId(folder._id)} onDoubleClick={() => !isMobile && setActiveTab(folder._id)} className={`relative flex items-center p-3 border rounded-xl transition-all gap-4 cursor-default ${!isMobile && viewMode === 'grid' ? 'flex-col justify-start h-28 text-center' : 'flex-row bg-white/5 hover:bg-white/10 border-white/5'}`}>
                                        <FolderIcon className={`${!isMobile && viewMode === 'grid' ? 'h-12 w-12 mt-1' : 'h-8 w-8'} text-yellow-500 shrink-0`} />
                                        <div className="flex-1 flex flex-col items-start min-w-0">
                                            <span className="font-semibold text-sm text-white/90 truncate w-full">{folder.name}</span>
                                            {isMobile && <span className="text-[10px] text-white/40">Folder</span>}
                                        </div>
                                        {isMobile && <button onClick={(e) => handleRightClick(e, folder._id, 'folder')} className="p-2 shrink-0 opacity-50"><MoreVertical className="h-5 w-5" /></button>}
                                    </div>
                                ))}

                                {displayNotes.map(note => (
                                    <div key={note._id} onClick={() => isMobile ? openNoteInNotepad({ id: note._id, title: note.title, content: note.content }) : setSelectedFileId(note._id)} onDoubleClick={() => !isMobile && openNoteInNotepad({ id: note._id, title: note.title, content: note.content })} className={`relative flex items-center p-3 border rounded-xl transition-all gap-4 cursor-default ${!isMobile && viewMode === 'grid' ? 'flex-col justify-start h-28 text-center' : 'flex-row bg-white/5 hover:bg-white/10 border-white/5'}`}>
                                        <FileText className={`${!isMobile && viewMode === 'grid' ? 'h-10 w-10 mt-2' : 'h-7 w-7'} text-white/80 shrink-0`} />
                                        <div className="flex-1 flex flex-col items-start min-w-0">
                                            <span className="font-semibold text-sm text-white/90 truncate w-full">{note.title}.txt</span>
                                            {isMobile && <span className="text-[10px] text-white/40">Text Document</span>}
                                        </div>
                                        {isMobile && <button onClick={(e) => handleRightClick(e, note._id, 'note')} className="p-2 shrink-0 opacity-50"><MoreVertical className="h-5 w-5" /></button>}
                                    </div>
                                ))}

                                {displayProjects.map(project => (
                                    <div key={project._id} onClick={() => isMobile ? setSelectedProject(project) : setSelectedFileId(project._id)} onDoubleClick={() => !isMobile && setSelectedProject(project)} className={`relative flex items-center p-3 border rounded-xl transition-all gap-4 cursor-default ${!isMobile && viewMode === 'grid' ? 'flex-col justify-start h-28 text-center' : 'flex-row bg-white/5 hover:bg-white/10 border-white/5'}`}>
                                        <Box className={`${!isMobile && viewMode === 'grid' ? 'h-12 w-12 mt-1' : 'h-8 w-8'} text-indigo-400 shrink-0`} />
                                        <div className="flex-1 flex flex-col items-start min-w-0">
                                            <span className="font-semibold text-sm text-white/90 truncate w-full">{project.name}</span>
                                            {isMobile && <span className="text-[10px] text-white/40">App Executable</span>}
                                        </div>
                                        {isMobile && <button onClick={(e) => handleRightClick(e, project._id, 'project')} className="p-2 shrink-0 opacity-50"><MoreVertical className="h-5 w-5" /></button>}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* MOBILE FLOATING ACTION BUTTON */}
                        {isMobile && !selectedProject && (
                            <button onClick={handleCreateFolder} className="fixed bottom-20 right-6 h-14 w-14 bg-sky-500 rounded-full flex items-center justify-center shadow-lg shadow-sky-500/30 text-white z-50 active:scale-95 transition-transform">
                                <FolderPlus className="h-6 w-6" />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* UNIVERSAL CONTEXT MENU / MOBILE BOTTOM SHEET */}
            {contextMenu && contextMenu.visible && (
                <div
                    style={!isMobile ? { top: contextMenu.y, left: contextMenu.x } : {}}
                    className={`fixed z-9999 bg-[#2d2d2d] border border-white/10 shadow-2xl text-sm text-white/90 animate-in fade-in duration-200 ${isMobile ? 'bottom-0 left-0 right-0 rounded-t-2xl pb-8 pt-2 px-4 slide-in-from-bottom-10' : 'w-56 rounded-lg py-1.5 zoom-in-95'
                        }`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {isMobile && <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-4" />}

                    {contextMenu.targetType !== 'empty' && (
                        <div className="space-y-1">
                            {!isMobile && (
                                <button onClick={() => {
                                    if (contextMenu.targetType === 'note') { const note = notes.find(n => n._id === contextMenu.targetId); if (note) openNoteInNotepad({ id: note._id, title: note.title, content: note.content }); }
                                    else if (contextMenu.targetType === 'project') setSelectedProject(projects.find(p => p._id === contextMenu.targetId) || null);
                                    else if (contextMenu.targetType === 'folder' || contextMenu.targetType === 'system') setActiveTab(contextMenu.targetId as string);
                                    setContextMenu(null);
                                }} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-sky-500 hover:text-white transition-colors">
                                    <FolderOpen className="h-4 w-4" /> Open
                                </button>
                            )}
                            <button onClick={handleCut} disabled={contextMenu.targetType === 'system' || contextMenu.targetType === 'project'} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 disabled:opacity-40 transition-colors"><Scissors className="h-4 w-4" /> Cut</button>
                            <button onClick={handleCopy} disabled={contextMenu.targetType === 'system' || contextMenu.targetType === 'project'} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 disabled:opacity-40 transition-colors"><Copy className="h-4 w-4" /> Copy</button>
                            <div className="h-px bg-white/10 my-2"></div>
                            <button onClick={handleRename} disabled={contextMenu.targetType === 'system' || contextMenu.targetType === 'project'} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 disabled:opacity-40 transition-colors"><Edit2 className="h-4 w-4" /> Rename</button>
                            <button onClick={handleDeleteTopBar} disabled={contextMenu.targetType === 'system' || contextMenu.targetType === 'project'} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-500/20 text-red-400 hover:text-red-300 disabled:opacity-40 transition-colors"><Trash2 className="h-4 w-4" /> Delete</button>
                        </div>
                    )}
                    {contextMenu.targetType === 'empty' && (
                        <div className="space-y-1">
                            <div className="px-4 py-2 text-white/40 font-semibold uppercase text-xs">Workspace Options</div>
                            <button onClick={handlePaste} disabled={!clipboard} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 disabled:opacity-40 transition-colors"><ClipboardPaste className="h-4 w-4" /> Paste Here</button>
                            <button onClick={handleCreateFolder} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"><FolderPlus className="h-4 w-4" /> New Folder</button>
                            {activeTab === 'documents' && (
                                <button onClick={() => { openNoteInNotepad({ id: null, title: 'Untitled', content: '' }); setContextMenu(null); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"><FileText className="h-4 w-4" /> New Text Document</button>
                            )}
                        </div>
                    )}
                    {isMobile && (
                        <button onClick={() => setContextMenu(null)} className="w-full mt-4 py-3 bg-white/5 rounded-xl font-medium text-white/70">Cancel</button>
                    )}
                </div>
            )}

            {/* Mobile context menu background overlay */}
            {isMobile && contextMenu && contextMenu.visible && (
                <div className="fixed inset-0 bg-black/60 z-9998" onClick={() => setContextMenu(null)} />
            )}
        </div>
    );
}