'use client';

import { useState, useEffect } from 'react';
import { Folder, ChevronRight, Monitor, ExternalLink, GitBranch, HardDrive, Loader2 } from 'lucide-react';

interface ProjectItem {
    _id: string;
    name: string;
    description: string;
    techStack: string[];
    liveUrl?: string;
    githubUrl?: string;
    category: string;
}

export default function FileExplorer() {
    const [activeTab, setActiveTab] = useState<'all' | 'web' | 'research'>('all');
    const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await fetch('/api/projects');
                const result = await response.json();
                if (result.success) {
                    setProjects(result.data);
                }
            } catch (error) {
                console.error("Failed to load system files:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProjects();
    }, []);

    const filteredProjects = projects.filter(project => {
        if (activeTab === 'web') return project.category === 'web';
        if (activeTab === 'research') return project.category === 'research';
        return true;
    });

    return (
        <div className="flex h-full w-full bg-[#191919] select-none text-xs font-normal text-white/90">

            <aside className="w-44 border-r border-white/5 bg-[#202020]/40 p-2 hidden sm:flex flex-col gap-1">
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-white/5 cursor-default text-white/60">
                    <Monitor className="h-3.5 w-3.5" />
                    <span className="font-semibold tracking-wide text-[10px] uppercase">Quick Access</span>
                </div>

                <button onClick={() => { setActiveTab('all'); setSelectedProject(null); }} className={`flex items-center gap-2 px-4 py-1.5 rounded text-left transition-colors ${activeTab === 'all' ? 'bg-white/10 text-white font-medium' : 'hover:bg-white/5 text-white/70'}`}>
                    <HardDrive className="h-3.5 w-3.5 text-sky-400" />
                    <span>This PC (All Works)</span>
                </button>

                <button onClick={() => { setActiveTab('web'); setSelectedProject(null); }} className={`flex items-center gap-2 px-6 py-1.5 rounded text-left transition-colors ${activeTab === 'web' ? 'bg-white/10 text-white font-medium' : 'hover:bg-white/5 text-white/70'}`}>
                    <Folder className="h-3.5 w-3.5 text-yellow-500" />
                    <span>Web Apps</span>
                </button>

                <button onClick={() => { setActiveTab('research'); setSelectedProject(null); }} className={`flex items-center gap-2 px-6 py-1.5 rounded text-left transition-colors ${activeTab === 'research' ? 'bg-white/10 text-white font-medium' : 'hover:bg-white/5 text-white/70'}`}>
                    <Folder className="h-3.5 w-3.5 text-yellow-500" />
                    <span>Research Lab</span>
                </button>
            </aside>

            <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#1e1e1e]">
                <div className="h-9 w-full bg-[#202020] border-b border-white/5 flex items-center px-3 gap-2 text-white/50">
                    <span>This PC</span>
                    <ChevronRight className="h-3 w-3" />
                    <span className="text-white/80 capitalize">{activeTab === 'all' ? 'All Projects' : `${activeTab} Applications`}</span>
                </div>

                <div className="flex-1 overflow-auto p-4 no-scrollbar relative">

                    {isLoading ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/50">
                            <Loader2 className="h-6 w-6 animate-spin text-sky-400" />
                            <span className="text-[10px] tracking-widest uppercase">Reading Disk Sectors...</span>
                        </div>
                    ) : !selectedProject ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {filteredProjects.map((project) => (
                                <div
                                    key={project._id}
                                    onDoubleClick={() => setSelectedProject(project)}
                                    onTouchEnd={() => setSelectedProject(project)}
                                    className="flex flex-col items-center justify-center p-4 bg-white/5 border border-white/5 rounded-lg cursor-default hover:bg-white/10 hover:border-white/10 transition-all text-center gap-2 group"
                                >
                                    <Folder className="h-10 w-10 text-yellow-500 shadow-md group-hover:scale-105 transition-transform" />
                                    <span className="font-medium tracking-wide text-white/90 truncate w-full">{project.name}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-200">
                            <button
                                onClick={() => setSelectedProject(null)}
                                className="mb-4 text-[10px] text-white/50 hover:text-white transition-colors bg-white/5 border border-white/10 px-2.5 py-1 rounded"
                            >
                                ← Back to Directory
                            </button>

                            <h2 className="text-lg font-bold text-white tracking-wide mb-1">{selectedProject.name}</h2>
                            <p className="text-white/60 leading-relaxed max-w-2xl mb-4">{selectedProject.description}</p>

                            <div className="flex flex-wrap gap-1.5 mb-6">
                                {selectedProject.techStack.map(tech => (
                                    <span key={tech} className="bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[10px] font-mono px-2 py-0.5 rounded">
                                        {tech}
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-center gap-3 border-t border-white/5 pt-4">
                                {selectedProject.liveUrl && (
                                    <a href={selectedProject.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white font-medium px-4 py-2 rounded-md transition-colors shadow-md">
                                        <ExternalLink className="h-3.5 w-3.5" />
                                        <span>Launch Project</span>
                                    </a>
                                )}
                                {selectedProject.githubUrl && (
                                    <a href={selectedProject.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium px-4 py-2 rounded-md transition-colors">
                                        <GitBranch className="h-3.5 w-3.5" />
                                        <span>Source Repository</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}