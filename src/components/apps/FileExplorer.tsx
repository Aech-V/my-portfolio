'use client';
import { useShallow } from 'zustand/react/shallow';

import { useState, useEffect, useRef } from 'react';
import MenuButton, { ActionMenu, type MenuAction } from '@/components/os/ActionMenu';
import FileCard from './FileCard';
import { useOSStore } from '@/store/useOSStore';
import { useAppSessionsStore } from '@/store/useAppSessionsStore';
import { useContentStore } from '@/store/useContentStore';
import type { ProjectItem } from '@/lib/content-types';
import { useVisitorFilesStore } from '@/store/useVisitorFilesStore';
import { isVisitorFile } from '@/lib/visitor-files';
import {
    Folder as FolderIcon, ChevronRight, Monitor, ExternalLink, HardDrive,
    Loader2, FileText, Trash2, Scissors, Copy, ClipboardPaste,
    Search, LayoutList, Grid as GridIcon, ArrowLeft, FolderPlus, Box
} from 'lucide-react';
import FileNameDialog from '@/components/os/FileNameDialog';
import Link from 'next/link';
import ProjectDetails from '@/components/portfolio/ProjectDetails';
import { projectPath } from '@/lib/project-content';
import { portfolioProjects } from '@/data/curated-projects';
import { FaGithub } from 'react-icons/fa';

export default function FileExplorer() {
    const { openNoteInNotepad, launchUrl, openRepository, isMobile } = useOSStore(useShallow(state => ({ openNoteInNotepad: state.openNoteInNotepad, launchUrl: state.launchUrl, openRepository: state.openRepository, isMobile: state.isMobile })));
    const handleOpenInBrowser = (url: string) => {
        try { launchUrl(url); } catch (error) { showError(error); }
    };
    const publishedProjects = useContentStore(state => state.projects);
    const projects = portfolioProjects(publishedProjects);
    const publishedNotes = useContentStore(state => state.notes);
    const publishedFolders = useContentStore(state => state.folders);
    const loading = useContentStore(state => state.loading);
    const contentErrors = useContentStore(state => state.errors);
    const loadContent = useContentStore(state => state.load);
    const isLoading = Object.values(loading).some(Boolean);
    const session = useAppSessionsStore(state => state.explorer);
    const updateSession = useAppSessionsStore(state => state.updateExplorer);
    const activeTab = session.directory;
    const searchQuery = session.search;
    const viewMode = session.view;
    const sortOrder = session.sort;
    const selectedProject = projects.find(project => project._id === session.projectId) ?? null;
    const setActiveTab = (directory: string) => { updateSession({ directory, projectId: null, search: '' }); setSelectedFileId(null); setContextMenu(null); };
    const setSelectedProject = (project: ProjectItem | null) => updateSession({ projectId: project?._id ?? null });
    const setSearchQuery = (search: string) => updateSession({ search });
    const setViewMode = (view: 'grid' | 'list') => updateSession({ view });
    const setSortOrder = (sort: 'asc' | 'desc') => updateSession({ sort });
    const contentRef = useRef<HTMLDivElement>(null);
    const previousView = useRef({ directory: session.directory, projectId: session.projectId });
    useEffect(() => {
        const changed = previousView.current.directory !== session.directory || previousView.current.projectId !== session.projectId;
        previousView.current = { directory: session.directory, projectId: session.projectId };
        if (!changed || useOSStore.getState().focusedAppId !== 'explorer' || useOSStore.getState().isLocked) return;
        const frame = requestAnimationFrame(() => {
            const content = contentRef.current;
            content?.scrollTo({ top: 0 });
            (content?.querySelector<HTMLElement>('[data-case-study-entry]') ?? content)?.focus();
        });
        return () => cancelAnimationFrame(frame);
    }, [session.directory, session.projectId]);
    const [nameDialog, setNameDialog] = useState<{ type: 'create' | 'rename'; initialValue: string; targetId?: string } | null>(null);
    const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
    const clipboard = useAppSessionsStore(state => state.clipboard);
    const setClipboard = useAppSessionsStore(state => state.setClipboard);
    const [statusMessage, setStatusMessage] = useState('Personal files stay on this device. Published files are read-only.');
    const [contextMenu, setContextMenu] = useState<{ visible: boolean; x: number; y: number; targetId: string | null; targetType: 'note' | 'project' | 'folder' | 'system' | 'empty'; trigger: HTMLElement; } | null>(null);
    const personalNotes = useVisitorFilesStore(state => state.notes);
    const personalFolders = useVisitorFilesStore(state => state.folders);
    const hydratePersonalFiles = useVisitorFilesStore(state => state.hydrate);
    const savePersonalNote = useVisitorFilesStore(state => state.saveNote);
    const savePersonalFolder = useVisitorFilesStore(state => state.saveFolder);
    const removePersonalFile = useVisitorFilesStore(state => state.removeFile);
    const storageError = useVisitorFilesStore(state => state.storageError);
    const notes = [...publishedNotes, ...personalNotes];
    const folders = [...publishedFolders, ...personalFolders];
    const currentParentId = activeTab === 'all' ? 'root' : activeTab;
    const canCreateHere = currentParentId === 'root' || currentParentId === 'documents' || isVisitorFile(currentParentId);
    const canModifySelected = isVisitorFile(selectedFileId);
    const canCopySelected = notes.some(note => note._id === selectedFileId) || personalFolders.some(folder => folder._id === selectedFileId);

    useEffect(() => {
        try { hydratePersonalFiles(); } catch { /* Storage errors are visible below. */ }
        void loadContent('projects'); void loadContent('notes'); void loadContent('folders');
    }, [hydratePersonalFiles, loadContent]);
    const showError = (error: unknown) => setStatusMessage(error instanceof Error ? error.message : 'Operation failed. Your files have not been changed.');
    const handleWorkspaceClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) { setSelectedFileId(null); setContextMenu(null); }
    };

    const handleRightClick = (e: React.MouseEvent | React.KeyboardEvent, id: string | null, type: 'note' | 'project' | 'folder' | 'system' | 'empty') => {
        e.preventDefault(); e.stopPropagation();
        setSelectedFileId(id);
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const x = Math.max(0, Math.min('clientX' in e ? e.clientX : rect.left, window.innerWidth - 230));
        const y = Math.max(0, Math.min('clientY' in e ? e.clientY : rect.bottom, window.innerHeight - 290));
        setContextMenu({ visible: true, x, y, targetId: id, targetType: type, trigger: e.currentTarget as HTMLElement });
    };

    const handleCreateFolder = () => {
        if (!canCreateHere) return setStatusMessage('Create personal files in Documents or a personal folder.');
        setNameDialog({ type: 'create', initialValue: 'New Folder' });
        setContextMenu(null);
    };

    const submitName = (name: string) => {
        if (!nameDialog) return false;
        try {
            if (nameDialog.type === 'create') {
                savePersonalFolder({ _id: `local-${crypto.randomUUID()}`, name, parentId: currentParentId, isSystem: false });
            } else {
                const note = personalNotes.find(item => item._id === nameDialog.targetId);
                const folder = personalFolders.find(item => item._id === nameDialog.targetId);
                if (note) savePersonalNote({ ...note, title: name, updatedAt: new Date().toISOString() });
                else if (folder) savePersonalFolder({ ...folder, name });
                else throw new Error('The personal file no longer exists.');
            }
            setStatusMessage('Personal file saved on this device.');
            return true;
        } catch (error) { showError(error); return false; }
    };

    const handleCopy = () => {
        const note = notes.find(item => item._id === selectedFileId);
        const folder = personalFolders.find(item => item._id === selectedFileId);
        if (note) { setClipboard({ action: 'copy', item: note, type: 'note' }); setStatusMessage('Note copied. Paste creates a personal copy.'); }
        else if (folder) { setClipboard({ action: 'copy', item: folder, type: 'folder' }); setStatusMessage('Personal folder copied.'); }
        setContextMenu(null);
    };

    const handleCut = () => {
        const note = personalNotes.find(item => item._id === selectedFileId);
        const folder = personalFolders.find(item => item._id === selectedFileId);
        if (note) setClipboard({ action: 'cut', item: note, type: 'note' });
        else if (folder) setClipboard({ action: 'cut', item: folder, type: 'folder' });
        else return setStatusMessage('Published files cannot be moved.');
        setStatusMessage('Ready to move. The original stays intact until you paste.');
        setContextMenu(null);
    };

    const handlePaste = () => {
        if (!clipboard) return;
        if (!canCreateHere) return setStatusMessage('Paste personal files into Documents or a personal folder.');
        try {
            if (clipboard.type === 'note') {
                const source = clipboard.action === 'cut'
                    ? personalNotes.find(note => note._id === clipboard.item._id)
                    : clipboard.item;
                if (!source) throw new Error('The source note no longer exists.');
                savePersonalNote({
                    ...source,
                    _id: clipboard.action === 'cut' ? source._id : `local-${crypto.randomUUID()}`,
                    title: clipboard.action === 'cut' ? source.title : `${source.title} - Copy`,
                    parentId: currentParentId, updatedAt: new Date().toISOString(),
                });
            } else {
                const source = personalFolders.find(folder => folder._id === clipboard.item._id);
                if (!source) throw new Error('The source folder no longer exists.');
                if (clipboard.action === 'copy' && (personalFolders.some(folder => folder.parentId === source._id) || personalNotes.some(note => note.parentId === source._id))) {
                    throw new Error('Only empty folders can be copied. Move the folder to preserve all its contents.');
                }
                savePersonalFolder({
                    ...source,
                    _id: clipboard.action === 'cut' ? source._id : `local-${crypto.randomUUID()}`,
                    name: clipboard.action === 'cut' ? source.name : `${source.name} - Copy`,
                    parentId: currentParentId,
                });
            }
            if (clipboard.action === 'cut') setClipboard(null);
            setStatusMessage('Personal file saved in this folder.');
        } catch (error) { showError(error); }
        setContextMenu(null);
    };

    const handleRename = () => {
        const note = personalNotes.find(item => item._id === selectedFileId);
        const folder = personalFolders.find(item => item._id === selectedFileId);
        if (!note && !folder) return setStatusMessage('Published files cannot be renamed.');
        setNameDialog({ type: 'rename', initialValue: note?.title ?? folder!.name, targetId: selectedFileId! });
        setContextMenu(null);
    };

    const handleDeleteTopBar = () => {
        const note = personalNotes.find(item => item._id === selectedFileId);
        const folder = personalFolders.find(item => item._id === selectedFileId);
        if (!note && !folder) return setStatusMessage('Published files cannot be deleted.');
        if (!window.confirm(`Delete personal file '${note?.title ?? folder?.name}' from this device?`)) return;
        try {
            removePersonalFile(selectedFileId!);
            if (clipboard?.item._id === selectedFileId) setClipboard(null);
            setSelectedFileId(null);
            setStatusMessage('Personal file deleted.');
        } catch (error) { showError(error); }
        setContextMenu(null);
    };

    const sortAlphabetically = (a: { name?: string; title?: string }, b: { name?: string; title?: string }) => {
        const nameA = (a.name || a.title || '').toLowerCase();
        const nameB = (b.name || b.title || '').toLowerCase();
        return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
    };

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

    const contextActions: MenuAction[] = contextMenu?.targetType === 'empty' ? [
        {label:'Paste here',disabled:!clipboard || !canCreateHere,action:handlePaste},
        {label:'New folder',disabled:!canCreateHere,action:handleCreateFolder},
        ...(activeTab==='documents'?[{label:'New text document',action:()=>openNoteInNotepad({id:null,title:'Untitled',content:''})}]:[]),
    ] : [
        {label:'Open',action:()=>{ if(!contextMenu) return; if(contextMenu.targetType==='note'){const note=notes.find(item=>item._id===contextMenu.targetId);if(note)openNoteInNotepad({id:note._id,title:note.title,content:note.content});} else if(contextMenu.targetType==='project')setSelectedProject(projects.find(item=>item._id===contextMenu.targetId)??null);else setActiveTab(contextMenu.targetId??'all');}},
        {label:'Cut',disabled:!canModifySelected,action:handleCut}, {label:'Copy',disabled:!canCopySelected,action:handleCopy},
        {label:'Rename',disabled:!canModifySelected,action:handleRename}, {label:'Delete',disabled:!canModifySelected,action:handleDeleteTopBar},
    ];
    return (
        <div className="@container flex flex-col h-full w-full os-surface select-none text-xs font-normal os-text font-sans" onClick={handleWorkspaceClick}>

            {/* DESKTOP TOOLBAR - Hidden on Mobile */}
            {!isMobile && (
                <div className="h-12 w-full os-toolbar border-b os-border flex items-center px-2 gap-2 os-muted relative z-40 shrink-0">
                    <div className="flex items-center gap-1 border-r os-border pr-2">
                        <button aria-label="Cut selected file" onClick={handleCut} disabled={!canModifySelected} className="p-2 hover:bg-[var(--os-hover)] rounded transition-colors disabled:opacity-30"><Scissors className="h-4 w-4" /></button>
                        <button aria-label="Copy selected file" onClick={handleCopy} disabled={!canCopySelected} className="p-2 hover:bg-[var(--os-hover)] rounded transition-colors disabled:opacity-30"><Copy className="h-4 w-4" /></button>
                        <button aria-label="Paste file" onClick={handlePaste} disabled={!clipboard || !canCreateHere} className="p-2 hover:bg-[var(--os-hover)] rounded transition-colors disabled:opacity-30"><ClipboardPaste className="h-4 w-4" /></button>
                        <button aria-label="Delete selected file" onClick={handleDeleteTopBar} disabled={!canModifySelected} className="p-2 hover:bg-[var(--os-hover)] rounded transition-colors disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <div className="flex items-center gap-1 border-r os-border pr-4">
                        <button aria-label="New folder" onClick={handleCreateFolder} disabled={!canCreateHere} className="flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--os-hover)] rounded transition-colors"><FolderPlus className="h-4 w-4" /><span className="hidden @min-[500px]:inline">New</span></button>
                        <MenuButton label="Sort files" className="flex min-h-11 items-center gap-2 rounded px-3 hover:bg-[var(--os-hover)]" items={[{label:'A to Z', checked:sortOrder==='asc', action:()=>setSortOrder('asc')},{label:'Z to A',checked:sortOrder==='desc',action:()=>setSortOrder('desc')}]}><LayoutList className="h-4 w-4" /><span className="hidden @min-[500px]:inline">Sort</span></MenuButton>
                        <MenuButton label="File view" className="flex min-h-11 items-center gap-2 rounded px-3 hover:bg-[var(--os-hover)]" items={[{label:'Large icons',checked:viewMode==='grid',action:()=>setViewMode('grid')},{label:'Details list',checked:viewMode==='list',action:()=>setViewMode('list')}]}><GridIcon className="h-4 w-4" /><span className="hidden @min-[500px]:inline">View</span></MenuButton>
                    </div>
                </div>
            )}

            {isMobile && <div className="flex shrink-0 items-center gap-1 border-b os-border os-toolbar px-2 py-1">
                <button aria-label="New folder" onClick={handleCreateFolder} disabled={!canCreateHere} className="h-11 w-11 rounded disabled:opacity-40"><FolderPlus className="mx-auto h-5 w-5" /></button>
                <button aria-label="Paste file" onClick={handlePaste} disabled={!clipboard || !canCreateHere} className="h-11 w-11 rounded disabled:opacity-40"><ClipboardPaste className="mx-auto h-5 w-5" /></button>
                <MenuButton label="Sort files" className="flex min-h-11 items-center gap-2 rounded px-2" items={[{label:'A to Z',checked:sortOrder==='asc',action:()=>setSortOrder('asc')},{label:'Z to A',checked:sortOrder==='desc',action:()=>setSortOrder('desc')}]}><LayoutList className="h-4 w-4" />Sort</MenuButton>
                <MenuButton label="File view" className="flex min-h-11 items-center gap-2 rounded px-2" items={[{label:'Large icons',checked:viewMode==='grid',action:()=>setViewMode('grid')},{label:'Details list',checked:viewMode==='list',action:()=>setViewMode('list')}]}><GridIcon className="h-4 w-4" />View</MenuButton>
            </div>}
            <div className="flex flex-1 overflow-hidden relative z-0">
                {/* DESKTOP SIDEBAR - Hidden on Mobile */}
                {!isMobile && (
                    <aside className="w-48 shrink-0 border-r os-border os-toolbar/40 p-2 hidden @min-[600px]:flex flex-col gap-1 text-[11px]">
                        <div className="flex items-center gap-2 px-2 py-1.5 rounded cursor-default os-muted mb-1">
                            <Monitor className="h-3.5 w-3.5" /><span className="font-semibold tracking-wide text-[9px] uppercase">Quick Access</span>
                        </div>
                        <div className="flex flex-col">
                            <button onClick={navigateToRoot} className={`flex items-center gap-1.5 px-2 py-1.5 rounded text-left transition-colors ${activeTab === 'all' ? 'bg-[var(--os-hover)] os-text font-medium' : 'hover:bg-[var(--os-hover)] os-muted'}`}>
                                <ChevronRight className={`h-3 w-3 transition-transform ${activeTab !== 'none' ? 'rotate-90' : ''}`} />
                                <HardDrive className="h-4 w-4 os-accent" />
                                <span className="text-xs">This PC</span>
                            </button>
                            <div className="flex flex-col ml-3.5 pl-2 border-l os-border mt-0.5 gap-0.5">
                                <button onClick={() => { setActiveTab('documents'); setSelectedProject(null); setSelectedFileId(null); }} className={`flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors ${activeTab === 'documents' ? 'bg-[var(--os-hover)] os-text font-medium' : 'hover:bg-[var(--os-hover)] os-muted'}`}>
                                    <FileText className="h-4 w-4 os-accent" />
                                    <span>Documents</span>
                                </button>
                                {folders.filter(f => f.parentId === 'root').sort(sortAlphabetically).map(folder => (
                                    <button key={folder._id} onContextMenu={(e) => !isMobile && handleRightClick(e, folder._id, 'folder')} onClick={() => { setActiveTab(folder._id); setSelectedProject(null); setSelectedFileId(null); }} className={`flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors ${activeTab === folder._id ? 'bg-[var(--os-hover)] os-text font-medium' : 'hover:bg-[var(--os-hover)] os-muted'}`}>
                                        <FolderIcon className="h-4 w-4 text-yellow-500" />
                                        <span className="truncate w-full">{folder.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>
                )}

                <div className="min-w-0 flex-1 flex flex-col h-full os-surface">
                    {/* BREADCRUMB BAR - Responsive */}
                    <div className={`w-full border-b os-border flex items-center px-3 gap-2 shrink-0 ${isMobile ? 'min-h-14 flex-wrap py-2 os-surface' : 'h-12 os-surface'}`}>
                        <button aria-label="Back to root directory" onClick={navigateToRoot} disabled={activeTab === 'all'} className="p-2 hover:bg-[var(--os-hover)] rounded-full transition-colors disabled:opacity-30">
                            <ArrowLeft className="h-5 w-5 os-muted" />
                        </button>

                        <div className="min-w-0 flex-1 flex items-center h-8 os-field border os-border rounded-lg px-3 os-muted gap-2">
                            {!isMobile && <Monitor className="h-3.5 w-3.5 os-accent" />}
                            <button onClick={navigateToRoot} className="shrink-0 font-medium text-sm hover:os-accent">Storage</button>
                            {activeTab !== 'all' && (
                                <><ChevronRight className="h-3.5 w-3.5 opacity-50" /><span className="capitalize truncate">{getActiveFolderName()}</span></>
                            )}
                        </div>

                        {(
                            <div className={`${isMobile ? 'w-full' : 'w-28 @min-[600px]:w-56'} min-h-8 os-field border os-border rounded-lg flex items-center px-3 os-muted`}>
                                <Search className="h-3.5 w-3.5 mr-2" />
                                <input aria-label="Search this directory" type="text" placeholder={`Search`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="min-w-0 bg-transparent w-full outline-none os-text" />
                            </div>
                        )}
                    </div>

                    {/* MAIN DIRECTORY VIEW */}
                    <div ref={contentRef} role="region" aria-label="Explorer content" tabIndex={-1} data-focus-entry className="min-h-0 flex-1 overflow-auto p-4 relative" onClick={handleWorkspaceClick} onContextMenu={(e) => !isMobile && handleRightClick(e, null, 'empty')}>
                        {isLoading && (
                            <div role="status" className="mb-4 flex items-center gap-2 text-xs os-muted"><Loader2 className="h-4 w-4 animate-spin os-accent" /> Loading published files…</div>
                        )}
                        {selectedProject ? (
                            // PROJECT INSPECTOR
                            <div data-case-study-entry tabIndex={-1} role="region" aria-label={'Case study for '+selectedProject.name} className="animate-in fade-in slide-in-from-bottom-2 duration-200 text-sm os-muted pb-20">
                                <button onClick={() => setSelectedProject(null)} className="mb-6 flex items-center gap-2 os-muted hover:os-text transition-colors bg-[var(--os-hover)] border os-border px-3 py-1.5 rounded-lg">
                                    <ArrowLeft className="h-4 w-4" /> Back to Directory
                                </button>
                                <ProjectDetails project={selectedProject} />
                                <Link href={projectPath(selectedProject)} target="_blank" rel="noopener noreferrer" className="my-6 inline-block rounded-lg border border-sky-400/30 px-4 py-2 os-accent hover:bg-sky-800/10">Open shareable case study ↗</Link>

                                <div className={`flex gap-3 border-t os-border pt-6 ${isMobile ? 'flex-col' : 'items-center'}`}>
                                    {selectedProject.liveUrl && (
                                        <button onClick={() => handleOpenInBrowser(selectedProject.liveUrl!)} className="flex justify-center items-center gap-2 bg-sky-700 text-white hover:bg-sky-800 os-text font-medium px-5 py-2.5 rounded-lg transition-colors">
                                            <ExternalLink className="h-4 w-4" /> <span>Launch Project</span>
                                        </button>
                                    )}
                                    {selectedProject.githubUrl && (
                                        <button onClick={() => { try { openRepository(selectedProject.githubUrl!); } catch (error) { showError(error); } }} className="flex justify-center items-center gap-2 bg-[var(--os-hover)] hover:bg-[var(--os-hover)] border os-border os-text font-medium px-5 py-2.5 rounded-lg transition-colors">
                                            <FaGithub className="h-4 w-4" /> <span>Source Repository</span>
                                        </button>
                                    )}
                                    {selectedProject.documentationId && (
                                        <button onClick={async () => {
                                            try {
                                                await loadContent('notes');
                                                const match = useContentStore.getState().notes.find(note => note._id === selectedProject.documentationId);
                                                if (match) openNoteInNotepad({ id: match._id, title: match.title, content: match.content });
                                                else setStatusMessage('Documentation is unavailable. Try refreshing published files.');
                                            } catch { setStatusMessage('Error mounting linked note module.'); }
                                        }}
                                            className={`flex justify-center items-center gap-2 bg-emerald-700 text-white hover:bg-emerald-800 os-text font-medium px-5 py-2.5 rounded-lg transition-colors ${!isMobile && 'ml-auto'}`}
                                        >
                                            <FileText className="h-4 w-4" /> <span>Open Documentation</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // FILE GRID / LIST
                            <div aria-label="Directory items" onClick={handleWorkspaceClick} className={viewMode === 'grid' ? 'grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3' : 'flex flex-col gap-2 pb-20'}>
                                {activeTab === 'all' && searchQuery === '' && <FileCard name="Documents" kind="System folder" grid={viewMode==='grid'} selected={selectedFileId==='documents'} mobile={isMobile} icon={<FileText className="h-8 w-8 shrink-0 os-accent" />} onSelect={()=>setSelectedFileId('documents')} onOpen={()=>setActiveTab('documents')} onActions={event=>handleRightClick(event,'documents','system')} />}
                                {displayFolders.map(folder=><FileCard key={folder._id} name={folder.name} kind={isVisitorFile(folder._id)?'Personal folder':'Published folder'} grid={viewMode==='grid'} selected={selectedFileId===folder._id} mobile={isMobile} icon={<FolderIcon className="h-8 w-8 shrink-0 text-yellow-400" />} onSelect={()=>setSelectedFileId(folder._id)} onOpen={()=>setActiveTab(folder._id)} onActions={event=>handleRightClick(event,folder._id,'folder')} />)}
                                {displayNotes.map(note=><FileCard key={note._id} name={note.title+'.txt'} kind={isVisitorFile(note._id)?'Personal note':'Published note'} grid={viewMode==='grid'} selected={selectedFileId===note._id} mobile={isMobile} icon={<FileText className="h-8 w-8 shrink-0 text-sky-300" />} onSelect={()=>setSelectedFileId(note._id)} onOpen={()=>openNoteInNotepad({id:note._id,title:note.title,content:note.content})} onActions={event=>handleRightClick(event,note._id,'note')} />)}
                                {displayProjects.map(project=><FileCard key={project._id} name={project.name} kind="Project" grid={viewMode==='grid'} selected={selectedFileId===project._id} mobile={isMobile} icon={<Box className="h-8 w-8 shrink-0 text-indigo-300" />} onSelect={()=>setSelectedFileId(project._id)} onOpen={()=>setSelectedProject(project)} onActions={event=>handleRightClick(event,project._id,'project')} />)}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div role="status" className="shrink-0 px-3 py-2 text-[11px] os-muted os-toolbar border-t os-border">{storageError ?? statusMessage}{Object.values(contentErrors).some(Boolean) && <><span className="ml-2">Published content could not fully load.</span><button onClick={() => { void useContentStore.getState().invalidate('projects', 'notes', 'folders'); }} className="ml-2 underline">Retry</button></>}</div>

            {nameDialog && <FileNameDialog title={nameDialog.type === 'create' ? "Create personal folder" : "Rename personal file"} initialValue={nameDialog.initialValue} maxLength={personalNotes.some(note => note._id === nameDialog.targetId) ? 200 : 120} error={storageError ?? statusMessage} onSubmit={submitName} onCancel={() => setNameDialog(null)} />}

            {contextMenu && <ActionMenu label="File actions" position={{x:contextMenu.x,y:contextMenu.y}} trigger={contextMenu.trigger} mobile={isMobile} onClose={()=>setContextMenu(null)} items={contextActions} />}

        </div>
    );
}
