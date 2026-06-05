import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Upload, FileText, CheckCircle, Clock, AlertCircle, Loader2, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import GlassCard from '../../components/GlassCard';

const TaskView: React.FC = () => {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploadingId, setUploadingId] = useState<number | null>(null);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/student/tasks');
            setTasks(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTasks(); }, []);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, taskId: number) => {
        if (!e.target.files || e.target.files.length === 0) return;

        setUploadingId(taskId);
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('task_id', taskId.toString());

        try {
            await api.post('/student/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            // Optional: Use a toast notification instead of alert
            fetchTasks(); // Refresh list to see status update
        } catch (err: any) {
            const errorMsg = err.response?.data?.detail;
            const message = typeof errorMsg === 'string' 
                ? errorMsg 
                : Array.isArray(errorMsg) 
                    ? errorMsg[0]?.msg || JSON.stringify(errorMsg)
                    : err.message || 'An unknown error occurred';
            alert('Upload Failed: ' + message);
        } finally {
            setUploadingId(null);
            // Reset input
            e.target.value = '';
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

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full min-h-[400px]">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <motion.div
            className="max-w-5xl mx-auto space-y-8"
            initial="hidden" animate="visible" variants={containerVariants}
        >
            <div className="flex items-center gap-4 mb-8">
                <div className="p-4 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl shadow-inner">
                    <FileText className="w-8 h-8 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-extrabold text-text">
                        My Assignments
                    </h1>
                    <p className="text-text-muted mt-1">Track deadlines and submit your work.</p>
                </div>
            </div>

            <div className="space-y-6">
                <AnimatePresence>
                    {tasks.map((task: any) => (
                        <motion.div key={task.id} variants={itemVariants} layout transition={{ duration: 0.3 }}>
                            <GlassCard className="p-6 md:p-8 hover:shadow-lg transition-shadow relative overflow-hidden group">
                                <div className={clsx(
                                    "absolute top-0 left-0 w-1.5 h-full",
                                    task.status === 'PENDING' ? "bg-amber-500" :
                                        task.status === 'APPROVED' ? "bg-emerald-500" :
                                            "bg-red-500"
                                )} />

                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="flex-1 space-y-3">
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-xl font-bold text-text">
                                                {task.title}
                                            </h3>
                                            <span className={clsx(
                                                "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5",
                                                task.status === 'PENDING' ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" :
                                                    task.status === 'APPROVED' ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" :
                                                        "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                            )}>
                                                {task.status === 'PENDING' && <Clock className="w-3.5 h-3.5" />}
                                                {task.status === 'APPROVED' && <CheckCircle className="w-3.5 h-3.5" />}
                                                {task.status === 'REJECTED' && <AlertCircle className="w-3.5 h-3.5" />}
                                                {task.status}
                                            </span>
                                        </div>

                                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm md:text-base">
                                            {task.description || <span className="italic opacity-70">No additional details provided.</span>}
                                        </p>

                                        <div className="flex items-center gap-4 text-xs font-semibold">
                                            <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 px-3 py-1.5 rounded-lg border border-rose-100 dark:border-rose-900/50">
                                                <Calendar className="w-4 h-4" /> Due: {new Date(task.deadline).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-start md:items-end gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-border">
                                        {task.status === 'PENDING' && (
                                            <label className="w-full md:w-auto relative overflow-hidden group/btn bg-gradient-to-r from-primary to-secondary text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold shadow-md hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed">
                                                {uploadingId === task.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5 group-hover/btn:-translate-y-0.5 transition-transform" />}
                                                {uploadingId === task.id ? 'Uploading...' : 'Upload Work'}
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    onChange={(e) => handleFileUpload(e, task.id)}
                                                    disabled={uploadingId === task.id}
                                                />
                                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform" />
                                            </label>
                                        )}

                                        {task.status === 'REJECTED' && (
                                            <div className="flex flex-col items-start md:items-end w-full md:w-auto gap-3">
                                                <div className="bg-red-50 dark:bg-red-900/10 border-l-4 border-red-500 p-3 rounded-r-lg w-full md:max-w-xs">
                                                    <p className="text-sm text-red-700 dark:text-red-400 font-medium break-words">
                                                        <span className="font-bold uppercase text-xs mr-1 opacity-70">Feedback:</span>
                                                        "{task.feedback}"
                                                    </p>
                                                </div>
                                                <label className="w-full md:w-auto relative overflow-hidden group/btn bg-gradient-to-r from-red-600 to-rose-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold shadow-md hover:-translate-y-0.5 transition-all cursor-pointer">
                                                    {uploadingId === task.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5 group-hover/btn:-translate-y-0.5 transition-transform" />}
                                                    {uploadingId === task.id ? 'Uploading...' : 'Resubmit Work'}
                                                    <input
                                                        type="file"
                                                        className="hidden"
                                                        onChange={(e) => handleFileUpload(e, task.id)}
                                                        disabled={uploadingId === task.id}
                                                    />
                                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform" />
                                                </label>
                                            </div>
                                        )}

                                        {task.status === 'APPROVED' && (
                                            <div className="bg-emerald-50 dark:bg-emerald-900/10 flex items-center gap-2 px-5 py-3 rounded-xl text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-100 dark:border-emerald-800/30">
                                                <CheckCircle className="w-5 h-5" /> Completed
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {tasks.length === 0 && !loading && (
                    <motion.div variants={itemVariants}>
                        <GlassCard className="text-center py-20 flex flex-col items-center justify-center text-text-muted">
                            <div className="p-5 bg-gray-100 dark:bg-gray-800/50 rounded-full mb-5">
                                <CheckCircle className="w-16 h-16 opacity-40 text-emerald-500" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-200 mb-2">You're All Caught Up!</h3>
                            <p className="max-w-md text-base">No pending tasks or assignments. Great job staying on top of your work!</p>
                        </GlassCard>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};
export default TaskView;
