'use client';
import { useShallow } from 'zustand/react/shallow';

import { useState, useEffect } from 'react';
import { parseRepository } from '@/lib/web-address';
import { useAppSessionsStore } from '@/store/useAppSessionsStore';
import { useOSStore } from '@/store/useOSStore';
import { Star, GitFork, Eye, AlertCircle, Loader2, FileCode2, ExternalLink, Folder, ArrowLeft, Code } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { BoundedCache } from '@/lib/bounded-cache';
import { readBoundedText } from '@/lib/bounded-text';
import { useAppActivity } from '@/hooks/useAppActivity';

interface Repository { full_name: string; stargazers_count: number; forks_count: number; watchers_count: number; }
interface Entry { name: string; path: string; type: string; sha: string; size: number; download_url: string | null; }
interface RepositoryView { repoData: Repository; contents: Entry[]; selectedFile: { name: string; content: string } | null; }
const cache = new BoundedCache<RepositoryView>();
const repositoryCache = new BoundedCache<Repository>();
export default function GithubViewer() {
    const active = useAppActivity('githubViewer');
    const [attempt, setAttempt] = useState(0);
    const { githubRepoUrl, isDarkMode, updateAppTitle } = useOSStore(useShallow(state => ({ githubRepoUrl: state.githubRepoUrl, isDarkMode: state.isDarkMode, updateAppTitle: state.updateAppTitle })));
    const repositoryPaths = useAppSessionsStore(state => state.repositoryPaths);
    const setPath = useAppSessionsStore(state => state.setRepositoryPath);
    let repository: ReturnType<typeof parseRepository> | null = null;
    let validationError = '';
    try { if (githubRepoUrl) repository = parseRepository(githubRepoUrl); }
    catch { validationError = 'Choose a valid HTTPS GitHub repository URL.'; }
    const owner = repository?.owner ?? '';
    const repo = repository?.repo ?? '';
    const repositoryKey = `${owner}/${repo}`;
    const currentPath = repositoryPaths[repositoryKey] ?? '';
    const setCurrentPath = (path: string) => setPath(repositoryKey, path);
    const key = `${repositoryKey}/${currentPath}`;
    const [result, setResult] = useState<{ key: string; data?: RepositoryView; error?: string } | null>(null);
    const view = result?.key === key ? result : null;
    const error = validationError || view?.error;
    const isLoadingRepo = Boolean(repository && !view);
    const isLoadingPath = isLoadingRepo;
    const repoData = view?.data?.repoData;
    const contents = view?.data?.contents ?? [];
    const selectedFile = view?.data?.selectedFile ?? null;
    useEffect(() => {
        if (!owner || !repo || !active) return;
        const controller = new AbortController();
        let disposed = false;
        const load = async () => {
            try {
                updateAppTitle('githubViewer', `${owner}/${repo} - Source`);
                const cached = cache.get(key);
                if (cached) { await Promise.resolve(); if (!disposed) setResult({ key, data: cached }); return; }
                const fetchJSON = async <T,>(url: string): Promise<T> => {
                    const response = await fetch(url, { signal: controller.signal });
                    if (!response.ok) throw new Error(response.status === 403 || response.status === 429 ? 'GitHub API rate limit reached. Please try later.' : 'Repository content is unavailable or private.');
                    return response.json();
                };
                const metadataCache = repositoryCache.get(repositoryKey);
                const repoPromise = metadataCache ? Promise.resolve(metadataCache) : fetchJSON<Repository>(`https://api.github.com/repos/${owner}/${repo}`);
                const [metadata, data] = await Promise.all([repoPromise, fetchJSON<Entry[] | Entry>(`https://api.github.com/repos/${owner}/${repo}/contents/${currentPath.split('/').map(encodeURIComponent).join('/')}`)]);
                let selected: RepositoryView['selectedFile'] = null;
                let entries: Entry[] = [];
                if (Array.isArray(data)) entries = data.sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1);
                else if (data.type === 'file') {
                    if (data.size > 100_000 || !data.download_url) throw new Error('This file is too large to preview. View it on GitHub.');
                    const download = new URL(data.download_url);
                    if (download.protocol !== 'https:' || download.hostname !== 'raw.githubusercontent.com') throw new Error('This file cannot be previewed safely. View it on GitHub.');
                    const rawResponse = await fetch(download.href, { signal: controller.signal });
                    if (!rawResponse.ok) throw new Error('Could not load this file.');
                    const text = await readBoundedText(rawResponse);
                    selected = { name: data.name, content: text };
                } else throw new Error('This entry cannot be previewed. View it on GitHub.');
                const dataView = { repoData: metadata, contents: entries, selectedFile: selected };
                if (!disposed) {
                    repositoryCache.set(repositoryKey, metadata); cache.set(key, dataView);
                    setResult({ key, data: dataView });
                }
            } catch (err) { if (!disposed) setResult({ key, error: err instanceof Error ? err.message : 'Could not load this repository.' }); }
        };
        void load();
        return () => { disposed = true; controller.abort(); };
    }, [owner, repo, key, currentPath, repositoryKey, updateAppTitle, active, attempt]);
    const handleNavigateUp = () => setCurrentPath(currentPath.split('/').slice(0, -1).join('/'));
    if (!githubRepoUrl) {
        return (
            <div className={`flex flex-col h-full items-center justify-center ${isDarkMode ? 'os-surface os-muted' : 'bg-gray-50 os-muted'}`}>
                <FaGithub className="h-12 w-12 mb-4 opacity-50" />
                <p>No repository selected.</p>
            </div>
        );
    }

    return (
        <div className={`flex flex-col h-full w-full font-sans select-none ${isDarkMode ? 'os-surface os-text' : 'bg-white text-gray-800'}`}>
            
            {/* Header Ribbon (Repo Stats) */}
            <div className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b shrink-0 ${isDarkMode ? 'os-field os-border' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex min-w-0 items-center gap-3">
                    <FaGithub className={`h-6 w-6 shrink-0 ${isDarkMode ? 'text-white' : 'text-gray-900'}`} />
                    <div className="min-w-0">
                        <h2 className="break-words text-sm font-bold tracking-tight">
                            {repoData ? repoData.full_name : `${owner}/${repo}`}
                        </h2>
                        <a href={githubRepoUrl} target="_blank" rel="noreferrer" className={`text-[10px] hover:underline flex items-center gap-1 mt-0.5 ${isDarkMode ? 'os-accent' : 'text-blue-600'}`}>
                            View on GitHub <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                    </div>
                </div>
                
                {repoData && (
                    <div className="flex items-center gap-4 text-xs font-medium">
                        <div className="flex items-center gap-1.5"><Star className="h-4 w-4 text-yellow-500" /> {repoData.stargazers_count}</div>
                        <div className="flex items-center gap-1.5"><GitFork className="h-4 w-4 os-muted" /> {repoData.forks_count}</div>
                        <div className="flex items-center gap-1.5"><Eye className="h-4 w-4 os-accent" /> {repoData.watchers_count}</div>
                    </div>
                )}
            </div>

            {/* Path Navigation Bar */}
            <div className={`flex items-center h-10 px-4 border-b shrink-0 gap-3 text-xs font-medium ${isDarkMode ? 'os-toolbar os-border' : 'bg-gray-100 border-gray-200'}`}>
                <button aria-label="Go to parent repository directory"
                    onClick={handleNavigateUp} 
                    disabled={!currentPath}
                    className={`p-1.5 rounded transition-colors ${currentPath ? (isDarkMode ? 'hover:bg-[var(--os-hover)] text-white' : 'hover:bg-gray-200 text-gray-900') : 'opacity-30 cursor-not-allowed'}`}
                >
                    <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0 flex-1 flex items-center gap-1.5 opacity-80 font-mono text-[11px]">
                    <button aria-label={'Repository root '+repo} onClick={() => setCurrentPath('')} className="min-w-0 truncate hover:underline">{repo}</button>
                    {currentPath && <span className="opacity-50">/</span>}
                    <span className="truncate os-accent">{currentPath.replace(/\//g, ' / ')}</span>
                </div>
            </div>

            {/* Main File/Code Area */}
            <div className="min-h-0 flex-1 overflow-y-auto relative">
                {(isLoadingRepo || isLoadingPath) && (
                    <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                        <Loader2 className="h-8 w-8 animate-spin os-accent" />
                        <span className="text-xs opacity-70">Querying GitHub API...</span>
                    </div>
                )}

                {error && (
                    <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 os-danger px-6 text-center">
                        <AlertCircle className="h-10 w-10" />
                        <span className="text-sm font-medium">{error}</span>
                        {!validationError && <button onClick={() => { setResult(null); setAttempt(value => value + 1); }} className="rounded border os-border px-4 py-2 os-text">Try again</button>}
                    </div>
                )}

                {!isLoadingRepo && !isLoadingPath && !error && (
                    <>
                        {/* Render File Contents */}
                        {selectedFile ? (
                            <div className="flex flex-col h-full w-full">
                                <div className={`flex items-center gap-2 px-4 py-2 border-b text-xs font-mono ${isDarkMode ? 'os-toolbar os-border' : 'bg-gray-50 border-gray-100'}`}>
                                    <Code className="h-4 w-4 os-accent" />
                                    <span>{selectedFile.name}</span>
                                </div>
                                <div className="flex-1 p-4 overflow-auto">
                                    <pre tabIndex={0} aria-label={`Source code for ${selectedFile.name}`} className={`select-text text-sm leading-relaxed font-mono whitespace-pre-wrap ${isDarkMode ? 'os-muted' : 'text-gray-800'}`}>
                                        <code>{selectedFile.content}</code>
                                    </pre>
                                </div>
                            </div>
                        ) : (
                            /* Render Directory List */
                            <div className="flex flex-col w-full h-full p-2">
                                {contents.map((item) => (
                                    <button 
                                        key={item.sha} 
                                        onClick={() => setCurrentPath(item.path)}
                                        className={`flex items-center gap-3 w-full p-2.5 rounded-md text-left transition-colors ${
                                            isDarkMode ? 'hover:bg-[var(--os-hover)] os-border' : 'hover:bg-gray-100 border-gray-100'
                                        }`}
                                    >
                                        {item.type === 'dir' ? (
                                            <Folder className="h-4 w-4 os-accent fill-sky-400/20 shrink-0" />
                                        ) : (
                                            <FileCode2 className="h-4 w-4 os-muted shrink-0" />
                                        )}
                                        <span className="text-xs truncate">{item.name}</span>
                                    </button>
                                ))}
                                {contents.length === 0 && (
                                    <div className="text-center p-10 opacity-50 text-xs">This directory is empty.</div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
