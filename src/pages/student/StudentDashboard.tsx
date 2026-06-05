import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, XCircle, TrendingUp, Award, Clock } from 'lucide-react';
import {
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../../components/GlassCard';
import Skeleton from '../../components/Skeleton';

const StudentDashboard = () => {
    const [stats, setStats] = useState<any>({ score: 0, rank: 'N/A', punctuality: '0%', tasks_completed: 0, suggestions: [] });
    const [pendingTasks, setPendingTasks] = useState<any[]>([]);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [uploading, setUploading] = useState(false);
    const [aiResult, setAiResult] = useState<any>(null);
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);

    // Mock Data for Graph (In real app, fetch from stats.history)
    const graphData = [
        { name: 'Task 1', score: 75 },
        { name: 'Task 2', score: 82 },
        { name: 'Task 3', score: 68 }, // Dip
        { name: 'Task 4', score: 88 },
        { name: 'Task 5', score: 92 },
    ];

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [statsRes, tasksRes, notifRes] = await Promise.all([
                api.get('/student/dashboard/stats'),
                api.get('/student/pending-tasks'),
                api.get('/student/notifications')
            ]);
            setStats(statsRes.data);
            setPendingTasks(tasksRes.data);
            setNotifications(notifRes.data);
        } catch (err) {
            console.error("Failed to fetch dashboard data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
            setAiResult(null);
        }
    };

    const handleUpload = async () => {
        if (!file || !selectedTaskId) {
            alert("Please select a file and a task");
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('task_id', selectedTaskId);

        setUploading(true);
        try {
            const res = await api.post('/student/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setAiResult(res.data);
            if (res.data.success) {
                fetchDashboardData(); // Refresh stats and lists
                setFile(null);
                setSelectedTaskId('');
            }
        } catch (err: any) {
            const errorMsg = err.response?.data?.detail;
            const message = typeof errorMsg === 'string' 
                ? errorMsg 
                : Array.isArray(errorMsg) 
                    ? errorMsg[0]?.msg || JSON.stringify(errorMsg)
                    : err.message || 'An unknown error occurred';
            alert("Upload failed: " + message);
        } finally {
            setUploading(false);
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
            className="space-y-6"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-text tracking-tight uppercase">
                        Dashboard
                    </h1>
                    <p className="text-text-muted font-medium">Your academic progress and daily goals.</p>
                </div>
            </div>

            {/* Stats Cards */}
            <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {loading ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                        <motion.div key={`skel-stat-${idx}`} variants={itemVariants}>
                            <GlassCard className="flex items-center justify-between h-full">
                                <div className="space-y-2 w-1/2">
                                    <Skeleton variant="text" width="80%" />
                                    <Skeleton variant="rectangular" height="2rem" width="60%" />
                                </div>
                                <Skeleton variant="circular" width="3.5rem" height="3.5rem" />
                            </GlassCard>
                        </motion.div>
                    ))
                ) : (
                    <>
                        <motion.div variants={itemVariants}>
                            <GlassCard className="h-full hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border-l-4 border-l-transparent hover:border-l-primary pt-6 pb-6 pr-6 pl-5 group">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-text-muted uppercase tracking-wider">Total Score</p>
                                        <h3 className="text-4xl font-extrabold text-text mt-3">{stats.score}</h3>
                                    </div>
                                    <div className="p-4 bg-blue-100/50 dark:bg-blue-900/30 rounded-2xl group-hover:scale-110 transition-transform">
                                        <Award className="text-blue-600 dark:text-blue-400 w-8 h-8" />
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                        <motion.div variants={itemVariants}>
                            <GlassCard className="h-full hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border-l-4 border-l-transparent hover:border-l-primary pt-6 pb-6 pr-6 pl-5 group">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-text-muted uppercase tracking-wider">Overall Rank</p>
                                        <h3 className="text-4xl font-extrabold text-text mt-3">{stats.rank}</h3>
                                    </div>
                                    <div className="p-4 bg-purple-100/50 dark:bg-purple-900/30 rounded-2xl group-hover:scale-110 transition-transform">
                                        <TrendingUp className="text-purple-600 dark:text-purple-400 w-8 h-8" />
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                        <motion.div variants={itemVariants}>
                            <GlassCard className="h-full hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border-l-4 border-l-transparent hover:border-l-primary pt-6 pb-6 pr-6 pl-5 group">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-text-muted uppercase tracking-wider">Punctuality</p>
                                        <h3 className="text-4xl font-extrabold text-text mt-3">{stats.punctuality}</h3>
                                    </div>
                                    <div className="p-4 bg-green-100/50 dark:bg-green-900/30 rounded-2xl group-hover:scale-110 transition-transform">
                                        <Clock className="text-green-600 dark:text-green-400 w-8 h-8" />
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                        <motion.div variants={itemVariants}>
                            <GlassCard className="h-full hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border-l-4 border-l-transparent hover:border-l-primary pt-6 pb-6 pr-6 pl-5 group">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-text-muted uppercase tracking-wider">Tasks Done</p>
                                        <h3 className="text-4xl font-extrabold text-text mt-3">{stats.tasks_completed}</h3>
                                    </div>
                                    <div className="p-4 bg-orange-100/50 dark:bg-orange-900/30 rounded-2xl group-hover:scale-110 transition-transform">
                                        <CheckCircle className="text-orange-600 dark:text-orange-400 w-8 h-8" />
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    </>
                )}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column (Main Action & Performance) */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Submit Daily Work (Always prominent) */}
                    <motion.div variants={itemVariants}>
                        <GlassCard className="p-1 px-1 overflow-hidden">
                            <div className="p-6 pb-0">
                                <h3 className="text-xl font-black mb-1 text-text flex items-center gap-2">
                                    <FileText className="w-6 h-6 text-primary" /> Mark Your Progress
                                </h3>
                                <p className="text-sm text-text-muted font-medium mb-6">Select a task and submit your daily work for AI evaluation.</p>
                            </div>

                            <div className="p-6 pt-0 space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black uppercase tracking-widest text-text-muted ml-1">Select Active Task</label>
                                        <select
                                            className="w-full bg-surface border border-border rounded-2xl p-3.5 text-sm font-bold focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none shadow-sm cursor-pointer"
                                            value={selectedTaskId}
                                            onChange={e => setSelectedTaskId(e.target.value)}
                                        >
                                            <option value="">-- Choose a Pending Task --</option>
                                            {pendingTasks.map(t => (
                                                <option key={t.id} value={t.id}>
                                                    {t.title} (Due: {new Date(t.deadline).toLocaleDateString()})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-xs font-black uppercase tracking-widest text-text-muted ml-1">Upload Submission</label>
                                        <div className="relative overflow-hidden group">
                                            <input type="file" id="file-upload" className="hidden" onChange={handleFileChange} />
                                            <label htmlFor="file-upload" className="cursor-pointer flex items-center justify-between bg-surface border border-border p-3.5 rounded-2xl text-sm font-bold hover:border-primary transition-all group-hover:shadow-md h-[52px]">
                                                <span className="truncate flex-1 text-left opacity-80">{file ? file.name : "Choose File..."}</span>
                                                <Upload className="w-5 h-5 text-primary ml-2 flex-shrink-0" />
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleUpload}
                                    disabled={uploading || !file || !selectedTaskId}
                                    className={`w-full py-4 rounded-2xl text-white font-black uppercase tracking-widest transition-all shadow-xl ${uploading || !file || !selectedTaskId ? 'bg-gray-400 dark:bg-gray-800 cursor-not-allowed opacity-50' : 'bg-gradient-to-r from-primary to-secondary hover:scale-[1.01] active:scale-[0.99] shadow-primary/20 hover:shadow-primary/30'}`}
                                >
                                    {uploading ? (
                                        <div className="flex items-center justify-center gap-3">
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            <span>Scanning with AI...</span>
                                        </div>
                                    ) : "Submit for Review"}
                                </button>
                                
                                <p className="text-[10px] text-center text-text-muted font-bold py-1">Supports PDF, DOCX, TXT. Powered by Google Gemini AI.</p>
                            </div>

                            {/* AI Result Inline */}
                            <AnimatePresence>
                                {aiResult && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0, scale: 0.95 }} 
                                        animate={{ height: 'auto', opacity: 1, scale: 1 }} 
                                        exit={{ height: 0, opacity: 0, scale: 0.95 }}
                                        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                                        className="overflow-hidden"
                                    >
                                        <div className={`m-6 p-6 rounded-[2rem] border-2 flex items-start gap-4 shadow-lg ${aiResult.success ? 'bg-green-500/5 border-green-500/20 shadow-green-500/5' : 'bg-red-500/5 border-red-500/20 shadow-red-500/5'}`}>
                                            <div className={`p-3 rounded-2xl ${aiResult.success ? 'bg-green-500/20 text-green-600' : 'bg-red-500/20 text-red-600'}`}>
                                                {aiResult.success ? <CheckCircle className="w-7 h-7" /> : <XCircle className="w-7 h-7" />}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className={`font-black text-xl tracking-tight leading-tight ${aiResult.success ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                                                    {aiResult.message}
                                                </h4>
                                                {aiResult.success && (
                                                    <div className="mt-3 flex items-center gap-3">
                                                        <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest">AI Proficiency</div>
                                                        <span className="text-2xl font-black text-primary">{aiResult.ai_score < 40 ? 'LOW' : aiResult.ai_score < 70 ? 'GOOD' : 'EXPERT'} <span className="text-sm opacity-50">({aiResult.ai_score}%)</span></span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </GlassCard>
                    </motion.div>

                    {/* Project Performance (Visual Grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <motion.h3 variants={itemVariants} className="md:col-span-2 text-xl font-black text-text flex items-center gap-2 mt-4 ml-1">
                            <TrendingUp className="text-primary w-6 h-6" /> My Performance Analysis
                        </motion.h3>
                        
                        {loading ? (
                            Array.from({ length: 2 }).map((_, idx) => (
                                <GlassCard key={idx} className="p-6 h-40"><Skeleton variant="rectangular" height="100%" /></GlassCard>
                            ))
                        ) : stats.project_stats && stats.project_stats.length > 0 ? (
                            stats.project_stats.map((proj: any, idx: number) => (
                                <motion.div key={idx} variants={itemVariants}>
                                    <GlassCard className="p-6 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 border-l-4 border-transparent hover:border-l-primary bg-surface/50 group/card">
                                        <div className="flex justify-between items-start mb-6">
                                            <div>
                                                <h4 className="font-black text-lg text-text tracking-tight uppercase leading-none group-hover/card:text-primary transition-colors">{proj.group_name}</h4>
                                                <p className="text-xs text-primary font-black uppercase tracking-widest mt-2">{proj.subject}</p>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-2xl font-black text-text group-hover/card:scale-110 transition-transform origin-right">{proj.assumed_marks}<span className="text-xs opacity-50 ml-0.5">/10</span></div>
                                                <p className="text-[10px] font-black text-text-muted uppercase tracking-tighter">Est. Marks</p>
                                            </div>
                                        </div>

                                        <div className="space-y-5">
                                            <div>
                                                <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-1.5">
                                                    <span className="text-text-muted">Project Shared Marks</span>
                                                    <span className="text-primary">{proj.contribution_pct}%</span>
                                                </div>
                                                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${proj.contribution_pct}%` }} transition={{ duration: 1, delay: 0.5 }} className="bg-gradient-to-r from-primary to-secondary h-full rounded-full" />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-1.5">
                                                    <span className="text-text-muted">Completion rate</span>
                                                    <span className="text-green-500">{proj.total_tasks > 0 ? Math.round((proj.my_submissions / proj.total_tasks) * 100) : 0}%</span>
                                                </div>
                                                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${proj.total_tasks > 0 ? (proj.my_submissions / proj.total_tasks) * 100 : 0}%` }} transition={{ duration: 1, delay: 0.7 }} className="bg-green-500 h-full rounded-full" />
                                                </div>
                                            </div>
                                        </div>
                                    </GlassCard>
                                </motion.div>
                            ))
                        ) : (
                            <GlassCard className="md:col-span-2 p-12 text-center text-text-muted opacity-60">No active projects found.</GlassCard>
                        )}
                    </div>
                </div>

                {/* Right Column (Insights & Meta) */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Insights Box (Moved from suggestions) */}
                    <motion.div variants={itemVariants}>
                        <div className="bg-gradient-to-br from-indigo-600 to-primary p-6 rounded-[2rem] text-white shadow-xl shadow-primary/20 relative overflow-hidden group">
                           <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                           <h3 className="text-lg font-black tracking-tight flex items-center gap-2 mb-4">
                                <AlertTriangle className="w-5 h-5 text-yellow-300" /> Improvement Plan
                           </h3>
                           <ul className="space-y-3">
                                {stats.suggestions?.map((s: string, i: number) => (
                                    <li key={i} className="flex items-start gap-2.5 text-sm font-medium leading-tight">
                                        <div className="w-1.5 h-1.5 rounded-full bg-white/40 mt-1.5 shrink-0" />
                                        <span>{s}</span>
                                    </li>
                                ))}
                                {(!stats.suggestions || stats.suggestions.length === 0) && <li className="text-xs opacity-70 italic">Performing optimally! No suggestions available.</li>}
                           </ul>
                        </div>
                    </motion.div>

                    {/* Progress Trend */}
                    <motion.div variants={itemVariants}>
                        <GlassCard className="p-6">
                            <h3 className="text-sm font-black text-text-muted uppercase tracking-widest mb-6">Score Evolution</h3>
                            <div className="h-44">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={graphData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.3} />
                                        <XAxis dataKey="name" hide />
                                        <YAxis domain={[0, 100]} hide />
                                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontSize: '11px', fontWeight: 'bold' }} />
                                        <Line type="monotone" dataKey="score" stroke="#4F46E5" strokeWidth={4} dot={false} activeDot={{ r: 6, fill: '#4F46E5', strokeWidth: 0 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* Recent Activity (Streamlined) */}
                    <motion.div variants={itemVariants}>
                        <GlassCard className="p-6">
                            <h3 className="text-sm font-black text-text-muted uppercase tracking-widest mb-6">Activity Feed</h3>
                            <div className="space-y-6">
                                {loading ? <Skeleton variant="text" /> : notifications.slice(0, 4).map((n, i) => (
                                    <div key={i} className="flex gap-4 group/feed">
                                        <div className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${n.type === 'NEW_TASK' ? 'bg-primary' : 'bg-emerald-500'}`} />
                                        <div>
                                            <p className="text-xs font-bold text-text leading-tight group-hover/feed:text-primary transition-colors cursor-default">{n.message}</p>
                                            <p className="text-[10px] text-text-muted font-black uppercase mt-1 opacity-60">{n.timestamp === 'Recent' ? 'Just now' : new Date(n.timestamp).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                ))}
                                {notifications.length === 0 && <p className="text-xs text-text-muted italic text-center py-4">No recent activity.</p>}
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};

export default StudentDashboard;
