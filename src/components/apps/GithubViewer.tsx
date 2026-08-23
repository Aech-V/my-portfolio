'use client';

import { useState, useEffect } from 'react';
import { useOSStore } from '@/store/useOSStore';
import { Star, GitFork, Eye, AlertCircle, Loader2, FileCode2, ExternalLink, Folder, ArrowLeft, Code } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

export default function GithubViewer() {
    const { githubRepoUrl, isDarkMode, updateAppTitle } = useOSStore();
    
    const [isLoadingRepo, setIsLoadingRepo] = useState(false);
    const [isLoadingPath, setIsLoadingPath] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [repoData, setRepoData] = useState<any>(null);
    
    // Advanced File Explorer States
    const [currentPath, setCurrentPath] = useState('');
    const [contents, setContents] = useState<any[]>([]);
    const [selectedFile, setSelectedFile] = useState<{name: string, content: string} | null>(null);

    // 1. Extract owner and repo globally
    const match = githubRepoUrl ? githubRepoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/) : null;
    const owner = match ? match[1] : '';
    const repo = match ? match[2].replace('.git', '') : '';

    // 2. Fetch Initial Repo Stats
    useEffect(() => {
        if (!owner || !repo) return;
        
        const fetchRepoData = async () => {
            setIsLoadingRepo(true);
            setError(null);
            
            try {
                updateAppTitle('githubViewer', `${owner}/${repo} - Source`);
                const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
                
                if (!repoRes.ok) {
                    if (repoRes.status === 403) throw new Error("GitHub API Rate Limit Exceeded.");
                    throw new Error("Repository not found or is private.");
                }
                
                const repoJson = await repoRes.json();
                setRepoData(repoJson);
            } catch (err: any) {
                setError(err.message);
                updateAppTitle('githubViewer', `Error - Git Viewer`);
            } finally {
                setIsLoadingRepo(false);
            }
        };

        fetchRepoData();
        setCurrentPath(''); // Reset path when opening a new repo
    }, [githubRepoUrl, owner, repo, updateAppTitle]);

    // 3. Fetch Directory Contents or File Data when path changes
    useEffect(() => {
        if (!owner || !repo || isLoadingRepo) return;

        const fetchPath = async () => {
            setIsLoadingPath(true);
            setError(null);
            setSelectedFile(null);
            setContents([]);

            try {
                const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${currentPath}`);
                if (!res.ok) throw new Error("Failed to fetch repository contents.");
                
                const data = await res.json();

                if (Array.isArray(data)) {
                    // It's a directory: Sort folders to the top, then files
                    data.sort((a, b) => {
                        if (a.type === b.type) return a.name.localeCompare(b.name);
                        return a.type === 'dir' ? -1 : 1;
                    });
                    setContents(data);
                } else if (data.type === 'file') {
                    // It's a file: Fetch the raw text to display
                    const rawRes = await fetch(data.download_url);
                    const text = await rawRes.text();
                    setSelectedFile({ name: data.name, content: text });
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoadingPath(false);
            }
        };

        fetchPath();
    }, [currentPath, owner, repo, isLoadingRepo]);

    // Navigate up one folder
    const handleNavigateUp = () => {
        if (!currentPath) return;
        const parts = currentPath.split('/');
        parts.pop(); // Remove current folder
        setCurrentPath(parts.join('/'));
    };

    if (!githubRepoUrl) {
        return (
            <div className={`flex flex-col h-full items-center justify-center ${isDarkMode ? 'bg-[#1e1e1e] text-white/50' : 'bg-gray-50 text-gray-500'}`}>
                <FaGithub className="h-12 w-12 mb-4 opacity-50" />
                <p>No repository selected.</p>
            </div>
        );
    }

    return (
        <div className={`flex flex-col h-full w-full font-sans select-none ${isDarkMode ? 'bg-[#1e1e1e] text-white/90' : 'bg-white text-gray-800'}`}>
            
            {/* Header Ribbon (Repo Stats) */}
            <div className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${isDarkMode ? 'bg-[#141414] border-white/10' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center gap-3">
                    <FaGithub className={`h-6 w-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`} />
                    <div>
                        <h2 className="text-sm font-bold tracking-tight">
                            {repoData ? repoData.full_name : `${owner}/${repo}`}
                        </h2>
                        <a href={githubRepoUrl} target="_blank" rel="noreferrer" className={`text-[10px] hover:underline flex items-center gap-1 mt-0.5 ${isDarkMode ? 'text-sky-400' : 'text-blue-600'}`}>
                            View on GitHub <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                    </div>
                </div>
                
                {repoData && (
                    <div className="flex items-center gap-4 text-xs font-medium">
                        <div className="flex items-center gap-1.5"><Star className="h-4 w-4 text-yellow-500" /> {repoData.stargazers_count}</div>
                        <div className="flex items-center gap-1.5"><GitFork className="h-4 w-4 text-gray-400" /> {repoData.forks_count}</div>
                        <div className="flex items-center gap-1.5"><Eye className="h-4 w-4 text-sky-400" /> {repoData.watchers_count}</div>
                    </div>
                )}
            </div>

            {/* Path Navigation Bar */}
            <div className={`flex items-center h-10 px-4 border-b shrink-0 gap-3 text-xs font-medium ${isDarkMode ? 'bg-[#1a1a1a] border-white/10' : 'bg-gray-100 border-gray-200'}`}>
                <button 
                    onClick={handleNavigateUp} 
                    disabled={!currentPath}
                    className={`p-1.5 rounded transition-colors ${currentPath ? (isDarkMode ? 'hover:bg-white/10 text-white' : 'hover:bg-gray-200 text-gray-900') : 'opacity-30 cursor-not-allowed'}`}
                >
                    <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="flex-1 truncate flex items-center gap-1.5 opacity-80 font-mono text-[11px]">
                    <span onClick={() => setCurrentPath('')} className="cursor-pointer hover:underline">{repo}</span> 
                    {currentPath && <span className="opacity-50">/</span>}
                    <span className="text-sky-400">{currentPath.replace(/\//g, ' / ')}</span>
                </div>
            </div>

            {/* Main File/Code Area */}
            <div className="flex-1 overflow-y-auto no-scrollbar relative">
                {(isLoadingRepo || isLoadingPath) && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                        <Loader2 className="h-8 w-8 animate-spin text-sky-500" />
                        <span className="text-xs opacity-70">Querying GitHub API...</span>
                    </div>
                )}

                {error && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-red-500 px-6 text-center">
                        <AlertCircle className="h-10 w-10" />
                        <span className="text-sm font-medium">{error}</span>
                    </div>
                )}

                {!isLoadingRepo && !isLoadingPath && !error && (
                    <>
                        {/* Render File Contents */}
                        {selectedFile ? (
                            <div className="flex flex-col h-full w-full">
                                <div className={`flex items-center gap-2 px-4 py-2 border-b text-xs font-mono ${isDarkMode ? 'bg-[#202020] border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                                    <Code className="h-4 w-4 text-sky-400" />
                                    <span>{selectedFile.name}</span>
                                </div>
                                <div className="flex-1 p-4 overflow-auto">
                                    <pre className={`text-[12px] leading-relaxed font-mono whitespace-pre-wrap ${isDarkMode ? 'text-white/80' : 'text-gray-800'}`}>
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
                                            isDarkMode ? 'hover:bg-white/5 border-white/5' : 'hover:bg-gray-100 border-gray-100'
                                        }`}
                                    >
                                        {item.type === 'dir' ? (
                                            <Folder className="h-4 w-4 text-sky-400 fill-sky-400/20 shrink-0" />
                                        ) : (
                                            <FileCode2 className="h-4 w-4 text-gray-400 shrink-0" />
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