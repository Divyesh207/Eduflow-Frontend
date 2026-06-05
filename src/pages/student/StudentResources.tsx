import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Download, FileText, FolderOpen, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import GlassCard from '../../components/GlassCard';

interface Resource {
    id: number;
    title: string;
    description: string;
    file_url: string;
    uploaded_at: string;
    subject: string;
}

const StudentResources: React.FC = () => {
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResources = async () => {
            try {
                const res = await api.get('/student/resources');
                setResources(res.data);
            } catch (err) {
                console.error("Failed to fetch resources", err);
            } finally {
                setLoading(false);
            }
        };
        fetchResources();
    }, []);

    // Group by subject
    const grouped = resources.reduce((acc, r) => {
        (acc[r.subject] = acc[r.subject] || []).push(r);
        return acc;
    }, {} as Record<string, Resource[]>);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full min-h-[400px]">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <motion.div
            className="max-w-7xl mx-auto space-y-8"
            initial="hidden" animate="visible" variants={containerVariants}
        >
            <div className="flex items-center gap-4 mb-8">
                <div className="p-4 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl shadow-inner">
                    <FolderOpen className="w-8 h-8 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-extrabold text-text">
                        Course Materials
                    </h1>
                    <p className="text-text-muted mt-1">Access study guides, notes, and resources for your subjects.</p>
                </div>
            </div>

            {Object.keys(grouped).length === 0 ? (
                <GlassCard className="text-center py-20 flex flex-col items-center justify-center text-text-muted">
                    <div className="p-4 bg-gray-100 dark:bg-gray-800/50 rounded-full mb-4">
                        <FolderOpen className="w-12 h-12 opacity-40" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-600 dark:text-gray-300 mb-2">No Resources Available</h3>
                    <p className="max-w-md text-sm">Your teachers haven't uploaded any materials yet. Check back later!</p>
                </GlassCard>
            ) : (
                <div className="space-y-10">
                    {Object.entries(grouped).map(([subject, list]) => (
                        <motion.div key={subject} variants={itemVariants} className="space-y-4">
                            <h3 className="text-xl font-bold text-text flex items-center gap-3">
                                <span className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs px-3 py-1.5 rounded-lg uppercase tracking-wider font-bold shadow-sm">
                                    {subject}
                                </span>
                                <span className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent dark:from-gray-700"></span>
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {list.map(res => (
                                    <GlassCard key={res.id} className="p-6 flex flex-col justify-between hover:shadow-lg transition-all group overflow-hidden relative">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                                            <FileText className="w-24 h-24 text-primary" />
                                        </div>
                                        <div className="relative z-10 flex flex-col h-full">
                                            <div className="flex items-start gap-4 mb-4">
                                                <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 rounded-xl text-blue-600 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-800/50">
                                                    <FileText className="w-7 h-7" />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="text-lg font-bold text-text line-clamp-2 leading-tight mb-1">{res.title}</h4>
                                                    <p className="text-xs font-semibold text-text-muted">
                                                        Added {new Date(res.uploaded_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                                    </p>
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-6 flex-1">
                                                {res.description || <span className="italic opacity-70">No additional details provided.</span>}
                                            </p>

                                            <a
                                                href={res.file_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full flex items-center justify-center gap-2 bg-background border border-border py-3 rounded-xl text-primary font-bold hover:bg-primary hover:text-white hover:border-transparent dark:hover:bg-primary transition-all shadow-sm group-hover:shadow group-hover:-translate-y-0.5"
                                            >
                                                <Download className="w-5 h-5" /> Download File
                                            </a>
                                        </div>
                                    </GlassCard>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </motion.div>
    );
};

export default StudentResources;
