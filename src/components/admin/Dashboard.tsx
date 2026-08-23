'use client';

import { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Plus, Trash2, LogOut, Sun, Moon, Edit2 } from 'lucide-react';
import { useOSStore } from '@/store/useOSStore';
import AddProjectModal from './AddProjectModal';

interface ProjectItem { _id: string; name: string; category: string; description: string; liveUrl?: string; githubUrl?: string; techStack?: string[]; features?: string[]; }
interface DashboardProps { secretKey: string; onLogout: () => void; }

export default function Dashboard({ secretKey, onLogout }: DashboardProps) {
    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [isMounted, setIsMounted] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);

    const { isDarkMode, toggleTheme } = useOSStore();

    const fetchProjects = async () => {
        const res = await fetch('/api/projects');
        const data = await res.json();
        if (data.success) setProjects(data.data);
    };

    useEffect(() => {
        setIsMounted(true);
        fetchProjects();
    }, []);

    const handleEditClick = (project: ProjectItem) => {
        setEditingProject(project);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingProject(null);
        setIsModalOpen(false);
    };

    const handleDelete = async (id: string) => {
        if (!id) {
            alert('Error: Project ID is undefined.');
            return;
        }

        if (!window.confirm('Are you sure you want to permanently delete this project?')) return;

        try {
            const res = await fetch('/api/projects', {
                method: 'DELETE',
                headers: { 
                    'Content-Type': 'application/json',
                    'x-admin-key': secretKey 
                },
                body: JSON.stringify({ id })
            });

            const data = await res.json();
            
            if (res.ok && data.success) {
                setProjects(projects.filter(p => p._id !== id));
            } else {
                alert(`Delete Failed: ${data.error || 'Unknown server error'}`);
            }
        } catch (e: any) {
            alert(`Network Exception: ${e.message}`);
        }
    };
    if (!isMounted) return <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0a0a]' : 'bg-gray-50'}`} />;

    return (
        <div className={`min-h-screen font-sans transition-colors duration-500 ${isDarkMode ? 'bg-[#0a0a0a] text-white' : 'bg-gray-50 text-gray-900'}`}>
            <nav className={`border-b transition-colors duration-500 ${isDarkMode ? 'bg-[#141414] border-white/10' : 'bg-white border-gray-200'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className={`h-8 w-8 rounded-lg flex items-center justify-center transition-colors ${isDarkMode ? 'bg-sky-500/10 border border-sky-500/20' : 'bg-blue-600'}`}>
                                {isDarkMode ? <ShieldCheck className="h-4 w-4 text-sky-400" /> : <Lock className="h-4 w-4 text-white" />}
                            </div>
                            <span className="font-semibold text-lg tracking-tight">Portfolio Admin</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={toggleTheme} className={`p-2 rounded-full transition-all duration-300 ${isDarkMode ? 'hover:bg-white/10 text-white/70 hover:text-white' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-900'}`}>
                                {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                            </button>
                            <div className={`h-4 w-px ${isDarkMode ? 'bg-white/10' : 'bg-gray-300'}`}></div>
                            <button onClick={onLogout} className={`flex items-center gap-2 text-sm transition-colors ${isDarkMode ? 'text-white/50 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}>
                                <LogOut className="h-4 w-4" /> Sign out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
                        <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Manage your active portfolio applications.</p>
                    </div>
                    <button onClick={() => { setEditingProject(null); setIsModalOpen(true); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${isDarkMode ? 'bg-sky-500 hover:bg-sky-400 text-white shadow-[0_0_15px_rgba(14,165,233,0.3)] border border-sky-400/50' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'}`}>
                        <Plus className="h-4 w-4" /> New Project
                    </button>
                </div>

                <div className={`rounded-xl overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-[#141414] border border-white/10 shadow-2xl shadow-black/50' : 'bg-white border border-gray-200 shadow-sm'}`}>
                    <ul className={`divide-y ${isDarkMode ? 'divide-white/10' : 'divide-gray-200'}`}>
                        {projects.length === 0 ? (
                            <li className={`p-8 text-center text-sm ${isDarkMode ? 'text-white/40' : 'text-gray-500'}`}>No projects found.</li>
                        ) : (
                            projects.map((project) => (
                                <li key={project._id} className={`p-6 flex items-center justify-between transition-colors ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-gray-50'}`}>

                                    <div className="flex flex-col gap-1.5 w-3/4">
                                        <span className="font-semibold">{project.name}</span>
                                        <span className={`text-sm line-clamp-1 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>{project.description}</span>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider w-fit mt-1 border ${isDarkMode ? 'bg-sky-500/10 border-sky-500/20 text-sky-400' : 'bg-blue-100 border-blue-200 text-blue-800'}`}>
                                            {project.category === 'root' ? 'This PC' : 'Custom Folder'}
                                        </span>
                                    </div>


                                    <div className="flex items-center gap-2">
                                        <button onClick={() => handleEditClick(project)} className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'text-white/40 hover:text-sky-400 hover:bg-sky-500/10' : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'}`}>
                                            <Edit2 className="h-4 w-4" />
                                        </button>
                                        <button onClick={() => handleDelete(project._id)} className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'text-white/40 hover:text-red-400 hover:bg-red-500/10' : 'text-gray-400 hover:text-red-600 hover:bg-red-50'}`}>
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>

                                </li>
                            ))
                        )}
                    </ul>
                </div>
            </main>

            <AddProjectModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onProjectAdded={fetchProjects}
                secretKey={secretKey}
                editData={editingProject}
            />
        </div>
    );
}