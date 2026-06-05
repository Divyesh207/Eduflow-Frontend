import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FileText, ExternalLink, CheckCircle, XCircle, Search, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../../components/GlassCard';

const SubmissionReview: React.FC = () => {
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [filter, setFilter] = useState('PENDING'); // PENDING, APPROVED, REJECTED, ALL
    const [selectedSub, setSelectedSub] = useState<any>(null); // For Modal
    const [feedback, setFeedback] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchSubmissions();
    }, [filter]);

    const fetchSubmissions = async () => {
        try {
            const res = await api.get(`/teacher/submissions?status=${filter}`);
            setSubmissions(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleReview = async (status: string) => {
        if (!selectedSub) return;
        try {
            await api.put(`/teacher/submissions/${selectedSub.id}/review`, null, {
                params: {
                    status_update: status,
                    feedback: feedback
                }
            });
            // Optional: Show a toast here instead of alert for better UX
            setSelectedSub(null);
            setFeedback('');
            fetchSubmissions();
        } catch (err: any) {
            alert('Error: ' + (err.response?.data?.detail || err.message));
        }
    };

    const filteredSubmissions = submissions.filter(sub =>
        sub.student_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.task_title?.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
            className="max-w-7xl mx-auto space-y-6"
            initial="hidden" animate="visible" variants={containerVariants}
        >
            <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-3xl font-extrabold text-text flex items-center gap-3">
                    <ClipboardList className="text-primary w-8 h-8" />
                    Submission Review
                </h1>

                <div className="flex bg-surface rounded-xl p-1.5 shadow-sm border border-border w-full md:w-auto overflow-x-auto">
                    {['PENDING', 'APPROVED', 'REJECTED', 'ALL'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-5 py-2 text-sm rounded-lg font-medium transition-all whitespace-nowrap ${filter === f ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
                        >
                            {f.charAt(0) + f.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>
            </motion.div>

            <motion.div variants={itemVariants}>
                <GlassCard className="p-0 overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <h3 className="text-xl font-bold text-text">
                            {filter.charAt(0) + filter.slice(1).toLowerCase()} Submissions
                            <span className="text-sm font-medium text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full ml-3">{submissions.length}</span>
                        </h3>

                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search student or task..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 pr-4 py-2 w-full sm:w-64 rounded-lg bg-background/50 border border-border text-sm focus:ring-2 focus:ring-primary outline-none transition-shadow text-text"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                            <thead className="bg-gray-50/50 dark:bg-gray-800/30">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Student & Task</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Submission Date</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Status & AI Score</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {filteredSubmissions.length > 0 ? filteredSubmissions.map(sub => (
                                    <tr key={sub.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-text">{sub.student_name}</div>
                                            <div className="text-sm text-text-muted mt-0.5 truncate max-w-[200px]">{sub.task_title}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted">
                                            {new Date(sub.submitted_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${filter === 'APPROVED' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:border-green-800 dark:text-green-400' : filter === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400' : 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-800 dark:text-yellow-400'}`}>
                                                    {filter === 'ALL' ? sub.status : filter}
                                                </span>
                                                {sub.ai_score !== undefined && (
                                                    <span title="AI Plagiarism/Quality Score" className={`px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1 ${sub.ai_score > 20 ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' : 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'}`}>
                                                        AI: {sub.ai_score}%
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right whitespace-nowrap">
                                            <button
                                                onClick={() => setSelectedSub(sub)}
                                                className="inline-flex items-center justify-center px-4 py-2 bg-surface border border-border rounded-lg text-sm font-medium text-primary hover:bg-primary/5 hover:border-primary/30 transition-colors shadow-sm"
                                            >
                                                Review
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center justify-center text-text-muted">
                                                <ClipboardList className="w-12 h-12 mb-3 opacity-20" />
                                                <p className="text-base font-medium">No submissions found.</p>
                                                <p className="text-sm mt-1">Try changing the filter or search query.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </GlassCard>
            </motion.div>

            {/* Review Modal */}
            <AnimatePresence>
                {selectedSub && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={() => setSelectedSub(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
                            className="bg-surface rounded-2xl shadow-2xl border border-border w-full max-w-lg overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="p-6 border-b border-border">
                                <h3 className="text-xl font-bold text-text">Review Submission</h3>
                                <p className="text-sm text-gray-500 mt-1">Provide feedback and grading decision</p>
                            </div>

                            <div className="p-6 space-y-5 bg-gray-50/50 dark:bg-gray-800/20">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-surface p-3 rounded-lg border border-border shadow-sm">
                                        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">Student</span>
                                        <span className="font-bold text-text truncate block">{selectedSub.student_name}</span>
                                    </div>
                                    <div className="bg-surface p-3 rounded-lg border border-border shadow-sm">
                                        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">AI Score</span>
                                        <span className={`font-bold text-lg ${selectedSub.ai_score > 20 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                            {selectedSub.ai_score}%
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-surface p-3 rounded-lg border border-border shadow-sm">
                                    <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">Task</span>
                                    <span className="font-medium text-text">{selectedSub.task_title}</span>
                                </div>

                                <a
                                    href={selectedSub.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-center p-4 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl transition-colors font-medium gap-2"
                                >
                                    <FileText className="w-5 h-5" />
                                    View Submitted Work <ExternalLink className="w-4 h-4 ml-1" />
                                </a>

                                <div>
                                    <label className="block text-sm font-semibold text-text-muted mb-2">Teacher Feedback</label>
                                    <textarea
                                        className="w-full bg-surface border border-border rounded-xl p-3 h-28 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none shadow-sm dark:text-text"
                                        value={feedback} onChange={e => setFeedback(e.target.value)}
                                        placeholder="Add constructive comments or reasons for rejection..."
                                    />
                                </div>
                            </div>

                            <div className="p-6 border-t border-border flex gap-3 bg-background/50">
                                <button
                                    onClick={() => setSelectedSub(null)}
                                    className="flex-1 py-2.5 px-4 bg-surface border border-border text-text-muted rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleReview('REJECTED')}
                                    className="flex-1 py-2.5 px-4 bg-red-600 text-white rounded-xl hover:bg-red-700 shadow-sm shadow-red-600/20 font-medium transition-colors flex items-center justify-center gap-2"
                                >
                                    <XCircle className="w-4 h-4" /> Reject
                                </button>
                                <button
                                    onClick={() => handleReview('APPROVED')}
                                    className="flex-1 py-2.5 px-4 bg-green-600 text-white rounded-xl hover:bg-green-700 shadow-sm shadow-green-600/20 font-medium transition-colors flex items-center justify-center gap-2"
                                >
                                    <CheckCircle className="w-4 h-4" /> Approve
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default SubmissionReview;
