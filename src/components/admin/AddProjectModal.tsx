'use client';

import { useState, useEffect } from 'react';
import { X, Trash2, Loader2, Layers, FolderIcon, FileText, Globe, Code2, Database } from 'lucide-react';
import { useOSStore } from '@/store/useOSStore';

interface FolderItem { _id: string; name: string; parentId: string; isSystem: boolean; }
interface AddProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onProjectAdded: () => void;
    secretKey: string;
    editData: any | null;
}

export default function AddProjectModal({ isOpen, onClose, onProjectAdded, secretKey, editData }: AddProjectModalProps) {
    const { isDarkMode } = useOSStore();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [liveFolders, setLiveFolders] = useState<FolderItem[]>([]);

    const [name, setName] = useState('');
    const [category, setCategory] = useState('root');
    const [description, setDescription] = useState('');
    const [liveUrl, setLiveUrl] = useState('');
    const [githubUrl, setGithubUrl] = useState('');
    const [techInput, setTechInput] = useState('');
    const [techStack, setTechStack] = useState<string[]>([]);
    const [highlightInput, setHighlightInput] = useState('');
    const [features, setFeatures] = useState<string[]>([]);

    const [createDoc, setCreateDoc] = useState(false);
    const [docTitle, setDocTitle] = useState('');
    const [docContent, setDocContent] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetch('/api/folders').then(res => res.json()).then(result => {
                if (result.success) setLiveFolders(result.data);
            });
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && editData) {
            setName(editData.name || ''); setCategory(editData.category || 'root');
            setDescription(editData.description || ''); setLiveUrl(editData.liveUrl || '');
            setGithubUrl(editData.githubUrl || ''); setTechStack(editData.techStack || []);
            setFeatures(editData.features || []); setCreateDoc(false);
        } else if (isOpen && !editData) {
            setName(''); setCategory('root'); setDescription(''); setLiveUrl(''); setGithubUrl('');
            setTechStack([]); setFeatures([]); setCreateDoc(false); setDocTitle(''); setDocContent('');
        }
    }, [isOpen, editData]);

    if (!isOpen) return null;

    const addTechBadge = () => { if (techInput.trim() && !techStack.includes(techInput.trim())) { setTechStack([...techStack, techInput.trim()]); setTechInput(''); } };
    const addFeatureLine = () => { if (highlightInput.trim()) { setFeatures([...features, highlightInput.trim()]); setHighlightInput(''); } };
    const removeTechBadge = (index: number) => setTechStack(techStack.filter((_, i) => i !== index));
    const removeFeatureLine = (index: number) => setFeatures(features.filter((_, i) => i !== index));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !description.trim()) return alert('Project Name and Description required!');
        setIsSubmitting(true);

        try {
            const payload: any = {
                name: name.trim(), category, description: description.trim(),
                liveUrl: liveUrl.trim(), githubUrl: githubUrl.trim(), techStack, features
            };

            if (editData) payload.id = editData._id;

            if (!editData && createDoc) {
                payload.docTitle = docTitle.trim() || `${name.trim()} Documentation`;
                payload.docContent = docContent;
            }

            const res = await fetch('/api/projects', {
                method: editData ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json', 'x-admin-key': secretKey },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                onProjectAdded();
                onClose();
            } else {
                alert('Server validation rejected transaction.');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 font-sans select-none animate-in fade-in duration-200">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

            <div className={`relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border overflow-hidden shadow-2xl transition-colors duration-300 ${isDarkMode ? 'bg-[#111111] border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}>

                {/* Header */}
                <div className={`flex items-center justify-between p-6 border-b shrink-0 ${isDarkMode ? 'border-white/10 bg-[#161616]' : 'border-gray-200 bg-white'}`}>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-sky-500/10 text-sky-400' : 'bg-blue-100 text-blue-600'}`}>
                            <Layers className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold tracking-tight">{editData ? 'Modify Project Asset' : 'Register New Portfolio Document'}</h3>
                            <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Configure database entity and ecosystem routes.</p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-white/40' : 'hover:bg-gray-100 text-gray-400'}`}>
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* THE FIX: <form> now wraps both the scrollable content AND the footer */}
                <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">

                    {/* Scrollable Form Body */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm scrollbar-thin scrollbar-thumb-white/10">

                        {/* SECTION: Identity */}
                        <div className={`p-5 rounded-xl border ${isDarkMode ? 'bg-[#161616] border-white/5' : 'bg-white border-gray-200 shadow-sm'}`}>
                            <div className="flex items-center gap-2 mb-4 font-semibold text-sky-500"><FolderIcon className="h-4 w-4" /> Asset Identity</div>
                            <div className="grid grid-cols-3 gap-5">
                                <div className="col-span-2">
                                    <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Project Title</label>
                                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={`w-full px-4 py-2.5 rounded-lg outline-none border transition-all ${isDarkMode ? 'bg-[#0a0a0a] border-white/10 focus:border-sky-500' : 'bg-gray-50 border-gray-300 focus:border-blue-500 focus:bg-white'}`} placeholder="e.g., Synced Real-Time Chat App" />
                                </div>
                                <div>
                                    <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Directory Path</label>
                                    <div className="relative">
                                        <select value={category} onChange={(e) => setCategory(e.target.value)} className={`w-full px-4 py-2.5 pr-10 rounded-lg outline-none border appearance-none font-medium capitalize transition-all ${isDarkMode ? 'bg-[#0a0a0a] border-white/10 focus:border-sky-500' : 'bg-gray-50 border-gray-300 focus:border-blue-500 focus:bg-white'}`}>
                                            <option value="root">This PC (Root Drive)</option>
                                            {liveFolders.map(folder => (<option key={folder._id} value={folder._id}>📁 {folder.name}</option>))}
                                        </select>
                                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none opacity-50"><FolderIcon className="h-4 w-4" /></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION: Ecosystem & Links */}
                        <div className={`p-5 rounded-xl border ${isDarkMode ? 'bg-[#161616] border-white/5' : 'bg-white border-gray-200 shadow-sm'}`}>
                            <div className="flex items-center gap-2 mb-4 font-semibold text-emerald-500"><Globe className="h-4 w-4" /> Deployment Links</div>
                            <div className="grid grid-cols-2 gap-5">
                                <div>
                                    <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Production Live URL</label>
                                    <input type="text" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} className={`w-full px-4 py-2.5 rounded-lg outline-none border transition-all ${isDarkMode ? 'bg-[#0a0a0a] border-white/10 focus:border-emerald-500' : 'bg-gray-50 border-gray-300 focus:border-emerald-500 focus:bg-white'}`} placeholder="https://..." />
                                </div>
                                <div>
                                    <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Source Code Repository</label>
                                    <input type="text" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className={`w-full px-4 py-2.5 rounded-lg outline-none border transition-all ${isDarkMode ? 'bg-[#0a0a0a] border-white/10 focus:border-emerald-500' : 'bg-gray-50 border-gray-300 focus:border-emerald-500 focus:bg-white'}`} placeholder="https://github.com/..." />
                                </div>
                            </div>
                        </div>

                        {/* SECTION: Technical Architecture */}
                        <div className={`p-5 rounded-xl border ${isDarkMode ? 'bg-[#161616] border-white/5' : 'bg-white border-gray-200 shadow-sm'}`}>
                            <div className="flex items-center gap-2 mb-4 font-semibold text-purple-500"><Database className="h-4 w-4" /> Architecture Details</div>

                            <div className="mb-5">
                                <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Project Summary</label>
                                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={`w-full px-4 py-2.5 rounded-lg outline-none border resize-none leading-relaxed transition-all ${isDarkMode ? 'bg-[#0a0a0a] border-white/10 focus:border-purple-500' : 'bg-gray-50 border-gray-300 focus:border-purple-500 focus:bg-white'}`} />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Tech Stack</label>
                                    <div className="flex gap-2 mb-3">
                                        <input type="text" value={techInput} onChange={(e) => setTechInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTechBadge())} className={`flex-1 px-3 py-2 rounded-lg outline-none border ${isDarkMode ? 'bg-[#0a0a0a] border-white/10 focus:border-purple-500' : 'bg-gray-50 border-gray-300 focus:border-purple-500'}`} placeholder="React, Node..." />
                                        <button type="button" onClick={addTechBadge} className={`px-4 rounded-lg font-medium transition-colors ${isDarkMode ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-200 hover:bg-gray-300'}`}>Add</button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {techStack.map((tech, index) => (
                                            <span key={index} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-mono text-[10px] tracking-wide border uppercase ${isDarkMode ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' : 'bg-purple-50 border-purple-200 text-purple-700'}`}>
                                                {tech}
                                                <button type="button" onClick={() => removeTechBadge(index)} className="hover:text-red-500 font-bold ml-1">×</button>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Engineering Features</label>
                                    <div className="flex gap-2 mb-3">
                                        <input type="text" value={highlightInput} onChange={(e) => setHighlightInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeatureLine())} className={`flex-1 px-3 py-2 rounded-lg outline-none border ${isDarkMode ? 'bg-[#0a0a0a] border-white/10 focus:border-purple-500' : 'bg-gray-50 border-gray-300 focus:border-purple-500'}`} placeholder="Custom WebSocket implementation..." />
                                        <button type="button" onClick={addFeatureLine} className={`px-4 rounded-lg font-medium transition-colors ${isDarkMode ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-200 hover:bg-gray-300'}`}>Add</button>
                                    </div>
                                    <ul className="space-y-2">
                                        {features.map((line, index) => (
                                            <li key={index} className={`flex items-start justify-between p-2.5 rounded-lg border gap-3 ${isDarkMode ? 'bg-[#0a0a0a] border-white/5' : 'bg-gray-50 border-gray-200'}`}>
                                                <span className="leading-relaxed flex-1 text-[11px] opacity-90">{line}</span>
                                                <button type="button" onClick={() => removeFeatureLine(index)} className="opacity-50 hover:opacity-100 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* SECTION: Documentation Generator */}
                        {!editData && (
                            <div className={`p-5 rounded-xl border transition-all duration-300 ${createDoc ? (isDarkMode ? 'bg-orange-500/5 border-orange-500/20' : 'bg-orange-50 border-orange-200') : (isDarkMode ? 'bg-[#161616] border-white/5' : 'bg-white border-gray-200 shadow-sm')}`}>
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" id="generateDocCheck" checked={createDoc} onChange={(e) => setCreateDoc(e.target.checked)} className={`h-5 w-5 rounded cursor-pointer ${isDarkMode ? 'accent-orange-500' : 'accent-orange-600'}`} />
                                    <label htmlFor="generateDocCheck" className={`font-bold cursor-pointer select-none flex items-center gap-2 ${createDoc ? 'text-orange-500' : ''}`}>
                                        <FileText className="h-5 w-5" /> Embed System Manual (Notepad Asset)
                                    </label>
                                </div>

                                {createDoc && (
                                    <div className="mt-5 space-y-5 animate-in fade-in slide-in-from-top-2 duration-300 border-t border-orange-500/20 pt-5">
                                        <div>
                                            <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Manual Document Title</label>
                                            <input type="text" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder={`${name || 'Project'} Documentation`} className={`w-full px-4 py-2.5 rounded-lg outline-none border font-mono transition-all ${isDarkMode ? 'bg-[#0a0a0a] border-orange-500/30 focus:border-orange-500' : 'bg-white border-orange-300 focus:border-orange-500'}`} />
                                        </div>
                                        <div>
                                            <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>Raw Markdown / Text Content</label>
                                            <textarea value={docContent} onChange={(e) => setDocContent(e.target.value)} rows={5} placeholder="Write technical setup instructions here..." className={`w-full px-4 py-2.5 rounded-lg outline-none border font-mono resize-none leading-relaxed transition-all ${isDarkMode ? 'bg-[#0a0a0a] border-orange-500/30 focus:border-orange-500' : 'bg-white border-orange-300 focus:border-orange-500'}`} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Footer Action Strip */}
                    <div className={`flex items-center justify-end gap-3 p-5 border-t shrink-0 ${isDarkMode ? 'border-white/10 bg-[#161616]' : 'border-gray-200 bg-white'}`}>
                        <button type="button" onClick={onClose} disabled={isSubmitting} className={`px-5 py-2.5 rounded-lg font-medium transition-colors ${isDarkMode ? 'bg-transparent border border-white/10 hover:bg-white/5' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'}`}>Cancel</button>
                        <button type="submit" disabled={isSubmitting} className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all duration-300 ${isDarkMode ? 'bg-sky-500 hover:bg-sky-400 text-white shadow-[0_0_15px_rgba(14,165,233,0.3)] disabled:opacity-50' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md disabled:opacity-50'
                            }`}>
                            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</> : (editData ? 'Update Project' : 'Deploy Project Asset')}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
}