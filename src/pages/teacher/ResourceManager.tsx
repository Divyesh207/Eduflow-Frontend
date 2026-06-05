import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Upload, Trash2, FileText, Download, FolderOpen, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../../components/GlassCard';

interface Resource {
    id: number;
    title: string;
    description: string;
    file_url: string;
    uploaded_at: string;
}

const ResourceManager: React.FC = () => {
    const [resources, setResources] = useState<Resource[]>([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const res = await api.get('/teacher/resources');
            setResources(res.data);
        } catch (err) {
            console.error("Failed to fetch resources", err);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !title) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('file', file);

        try {
            await api.post('/teacher/resources', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            // Optional: toast instead of alert
            setTitle('');
            setDescription('');
            setFile(null);
            // Reset file input UI
            const fileInput = document.getElementById('file-upload') as HTMLInputElement;
            if (fileInput) fileInput.value = '';

            fetchResources();
        } catch (err: any) {
            const errorMsg = err.response?.data?.detail;
            const message = typeof errorMsg === 'string' 
                ? errorMsg 
                : Array.isArray(errorMsg) 
                    ? errorMsg[0]?.msg || JSON.stringify(errorMsg)
                    : err.message || 'An unknown error occurred';
            alert('Upload failed: ' + message);
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to delete this resource?")) return;
        try {
            await api.delete(`/teacher/resources/${id}`);
            fetchResources();
        } catch (err) {
            console.error("Failed to delete resource", err);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            className="flex flex-col lg:flex-row h-[calc(100vh-8rem)] gap-6 max-w-7xl mx-auto"
            initial="hidden" animate="visible" variants={containerVariants}
        >
            {/* Left: Upload Form */}
            <motion.div variants={itemVariants} className="w-full lg:w-1/3 flex flex-col h-full shrink-0">
                <GlassCard className="p-6 flex flex-col h-full overflow-y-auto custom-scrollbar">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
                        <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                            <Upload className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-extrabold text-text">
                            Upload Resource
                        </h2>
                    </div>

                    <form onSubmit={handleUpload} className="space-y-5 flex-1 flex flex-col">
                        <div className="space-y-4 flex-1">
                            <div>
                                <label className="block text-sm font-semibold text-text-muted mb-1.5">Title</label>
                                <input
                                    type="text"
                                    className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-shadow text-text"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    required
                                    placeholder="e.g. Science Project Guidelines"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-text-muted mb-1.5">Description</label>
                                <textarea
                                    className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-shadow h-28 resize-none text-text"
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    placeholder="Optional details or instructions..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-text-muted mb-1.5">File Attachment</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-border border-dashed rounded-xl hover:bg-surface-hover/50 transition-colors">
                                    <div className="space-y-1 text-center">
                                        <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        <div className="flex justify-center text-sm text-text-muted">
                                            <label htmlFor="file-upload" className="relative cursor-pointer bg-transparent rounded-md font-medium text-primary hover:text-primary-dark focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary">
                                                <span>Upload a file</span>
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} required />
                                            </label>
                                        </div>
                                        <p className="text-xs text-gray-500">{file ? file.name : "PDF, DOCX, ZIP up to 10MB"}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={uploading || !title || !file}
                            className="w-full mt-auto flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-secondary text-white py-3 rounded-xl font-bold shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                            {uploading ? "Uploading..." : "Publish Resource"}
                        </button>
                    </form>
                </GlassCard>
            </motion.div>

            {/* Right: Resource List */}
            <motion.div variants={itemVariants} className="w-full lg:w-2/3 flex flex-col h-full">
                <GlassCard className="flex-1 flex flex-col p-0 overflow-hidden relative">
                    <div className="p-6 border-b border-border bg-white/50 dark:bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
                        <h2 className="text-2xl font-extrabold text-text flex items-center gap-2">
                            <FolderOpen className="text-primary w-6 h-6" /> Resource Library
                        </h2>
                        <p className="text-text-muted text-sm mt-1 font-medium">Manage and share files with your students.</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-gray-50/30 dark:bg-gray-900/10">
                        <AnimatePresence>
                            {resources.map((res) => (
                                <motion.div
                                    key={res.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    whileHover={{ scale: 1.01 }}
                                    className="p-5 border border-border bg-surface rounded-2xl shadow-sm hover:shadow-md flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 rounded-xl text-blue-600 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-800">
                                            <FileText className="w-6 h-6" />
                                        </div>
                                        <div className="flex flex-col">
                                            <h3 className="text-lg font-bold text-text">{res.title}</h3>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5 flex items-center gap-2">
                                                <span>{new Date(res.uploaded_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                                            </p>
                                            <p className="text-sm text-text-muted line-clamp-2">{res.description || "No specific instructions provided."}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 sm:self-center self-end">
                                        <a
                                            href={res.file_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-center p-2.5 bg-gray-50 dark:bg-gray-700 border border-border text-text-muted rounded-xl hover:bg-white dark:hover:bg-gray-600 shadow-sm transition-colors"
                                            title="Download Item"
                                        >
                                            <Download className="w-5 h-5" />
                                        </a>
                                        <button
                                            onClick={() => handleDelete(res.id)}
                                            className="flex items-center justify-center p-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/40 shadow-sm transition-colors"
                                            title="Delete Item"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {resources.length === 0 && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="text-center py-16 flex flex-col items-center justify-center h-full text-text-muted"
                            >
                                <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                                    <FolderOpen className="w-12 h-12 opacity-40" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-600 dark:text-gray-300 mb-2">No Resources Found</h3>
                                <p className="max-w-xs text-sm">Upload instructional materials, study guides, and assignment files to share with your classes.</p>
                            </motion.div>
                        )}
                    </div>
                </GlassCard>
            </motion.div>
        </motion.div>
    );
};

export default ResourceManager;
