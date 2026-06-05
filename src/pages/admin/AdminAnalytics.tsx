import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Download, Users, GraduationCap, BarChart3, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../../components/GlassCard';

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-surface border border-border rounded-xl shadow-xl px-4 py-3 text-sm backdrop-blur-md">
                <p className="font-bold text-text mb-1">{label}</p>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0].fill }} />
                    <p className="text-primary font-bold">{payload[0].value.toFixed(1)} <span className="text-[10px] text-text-muted uppercase ml-1">{payload[0].name}</span></p>
                </div>
            </div>
        );
    }
    return null;
};

const AdminAnalytics: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'students' | 'teachers'>('students');
    const [students, setStudents] = useState<any[]>([]);
    const [teachers, setTeachers] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'students') {
                const res = await api.get('/admin/stats/performance/students');
                setStudents(res.data);
            } else if (activeTab === 'teachers') {
                const res = await api.get('/admin/stats/performance/teachers');
                setTeachers(res.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const downloadReport = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text(`Admin Report - ${activeTab.toUpperCase()}`, 14, 20);
        doc.setFontSize(12);
        doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

        if (activeTab === 'students') {
            const rows = students.map(s => [
                s.full_name, s.roll_no, s.academic_year, s.overall_score,
                s.subjects.map((sub: any) => `${sub.subject}: ${sub.score}`).join(', ')
            ]);
            autoTable(doc, {
                head: [['Name', 'Roll No', 'Year', 'Overall Score', 'Subject Scores']],
                body: rows,
                startY: 40
            });
            doc.save('students_performance.pdf');
        } else if (activeTab === 'teachers') {
            const rows = teachers.map(t => [
                t.full_name, t.teacher_id, t.subject, t.groups_active, t.tasks_assigned
            ]);
            autoTable(doc, {
                head: [['Name', 'ID', 'Subject', 'Groups', 'Tasks']],
                body: rows,
                startY: 40
            });
            doc.save('teachers_performance.pdf');
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    return (
        <motion.div
            className="max-w-7xl mx-auto space-y-6"
            initial="hidden" animate="visible" variants={containerVariants}
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <div className="p-4 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl shadow-inner">
                        <BarChart3 className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold text-text">
                            Analytics & Reports
                        </h1>
                        <p className="text-text-muted mt-1">Monitor performance and download system reports.</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 self-stretch sm:self-auto bg-gray-100/80 dark:bg-gray-800/80 p-1.5 rounded-xl border border-border">
                    <button
                        onClick={() => setActiveTab('students')}
                        className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'students' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-text-muted hover:text-text dark:hover:text-white'}`}
                    >
                        <GraduationCap className="w-4 h-4" /> Students
                    </button>
                    <button
                        onClick={() => setActiveTab('teachers')}
                        className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'teachers' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-text-muted hover:text-text dark:hover:text-white'}`}
                    >
                        <Users className="w-4 h-4" /> Teachers
                    </button>
                </div>
            </div>

            <div className="flex justify-end mb-4">
                <button
                    onClick={downloadReport}
                    className="flex items-center gap-2 px-5 py-2.5 bg-surface border border-border rounded-xl hover:bg-gray-50 dark:hover:bg-gray-750 text-text-muted font-bold shadow-sm transition-all hover:-translate-y-0.5"
                >
                    <Download className="w-4 h-4 text-primary" /> Download PDF Report
                </button>
            </div>

            <AnimatePresence mode="wait">
                {loading ? (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center py-20"
                    >
                        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                        <p className="text-text-muted font-medium">Gathering insights...</p>
                    </motion.div>
                ) : (
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                    >
                        {activeTab === 'students' && (
                            <div className="space-y-6">
                                {/* Graph Overview */}
                                <GlassCard className="p-6 h-96 flex flex-col">
                                    <h3 className="text-lg font-bold mb-6 text-text flex items-center gap-2">
                                        <BarChart3 className="w-5 h-5 text-primary" /> Overall Student Performance
                                    </h3>
                                    <div className="flex-1 min-h-0 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={students} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                                                <XAxis dataKey="full_name" tick={{ fontSize: 11, fill: '#6B7280' }} interval={0} angle={-30} textAnchor="end" height={60} stroke="#D1D5DB" />
                                                <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#6B7280' }} stroke="#D1D5DB" />
                                                <Tooltip
                                                    content={<CustomTooltip />}
                                                    cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                                                />
                                                <Bar dataKey="overall_score" name="Overall Score" radius={[6, 6, 0, 0]} barSize={40} animationDuration={1500}>
                                                    {students.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.overall_score >= 8 ? '#10b981' : entry.overall_score >= 5 ? '#f59e0b' : '#ef4444'} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </GlassCard>

                                {/* Table */}
                                <GlassCard className="p-0 overflow-hidden relative">
                                    <div className="p-6 border-b border-border bg-white/50 dark:bg-gray-900/50 backdrop-blur-md">
                                        <h3 className="text-lg font-bold text-text">Detailed Student Metrics</h3>
                                    </div>
                                    <div className="overflow-x-auto custom-scrollbar">
                                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/50">
                                            <thead className="bg-gray-50/80 dark:bg-gray-900/40">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Student</th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Roll No</th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Year</th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Overall Score</th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Subject Analysis</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50 bg-transparent">
                                                {students.map((s, idx) => (
                                                    <motion.tr
                                                        key={s.id}
                                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
                                                        className="hover:bg-primary/5 transition-colors group"
                                                    >
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="font-bold text-text">{s.full_name}</div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted font-medium bg-gray-50/50 dark:bg-gray-900/20">{s.roll_no}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted">{s.academic_year}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className={`inline-flex items-center justify-center px-3 py-1 rounded-lg text-sm font-black ${s.overall_score >= 8 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : s.overall_score >= 5 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                                                                {s.overall_score.toFixed(1)} <span className="text-[10px] opacity-70 ml-1">/ 10</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-wrap gap-2">
                                                                {s.subjects.map((sub: any) => (
                                                                    <div key={sub.subject} className="bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg text-xs font-medium border border-border">
                                                                        <span className="text-text-muted mr-1.5">{sub.subject}:</span>
                                                                        <span className="font-bold text-text">{sub.score}</span>
                                                                        <span className="text-blue-500 ml-1.5 opacity-70" title="Tasks Completed">({sub.tasks_completed} done)</span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </td>
                                                    </motion.tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {students.length === 0 && (
                                            <div className="p-8 text-center text-gray-500">No student performance data found.</div>
                                        )}
                                    </div>
                                </GlassCard>
                            </div>
                        )}

                        {activeTab === 'teachers' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Completion Rate Graph */}
                                    <GlassCard className="p-6 h-96 flex flex-col">
                                        <h3 className="text-lg font-bold mb-6 text-text flex items-center gap-2">
                                            <BarChart3 className="w-5 h-5 text-emerald-500" /> Task Completion Rate
                                        </h3>
                                        <div className="flex-1 min-h-0 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={teachers} layout="vertical" margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#374151" opacity={0.2} />
                                                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#6B7280' }} stroke="#D1D5DB" />
                                                    <YAxis dataKey="full_name" type="category" width={100} tick={{ fontSize: 11, fill: '#6B7280' }} stroke="#D1D5DB" />
                                                    <Tooltip
                                                        content={<CustomTooltip />}
                                                        cursor={{ fill: 'rgba(55, 65, 81, 0.05)' }}
                                                    />
                                                    <Bar dataKey="completion_rate" fill="#10B981" name="Completion Rate %" radius={[0, 6, 6, 0]} barSize={32} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </GlassCard>

                                    {/* Avg Score Graph */}
                                    <GlassCard className="p-6 h-96 flex flex-col">
                                        <h3 className="text-lg font-bold mb-6 text-text flex items-center gap-2">
                                            <BarChart3 className="w-5 h-5 text-amber-500" /> Avg. Student Score by Teacher
                                        </h3>
                                        <div className="flex-1 min-h-0 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={teachers} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                                                    <XAxis dataKey="full_name" tick={{ fontSize: 11, fill: '#6B7280' }} stroke="#D1D5DB" />
                                                    <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#6B7280' }} stroke="#D1D5DB" />
                                                    <Tooltip
                                                        content={<CustomTooltip />}
                                                        cursor={{ fill: 'rgba(55, 65, 81, 0.05)' }}
                                                    />
                                                    <Bar dataKey="avg_score" name="Avg Score" radius={[6, 6, 0, 0]} barSize={40}>
                                                        {teachers.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.avg_score >= 8 ? '#10b981' : entry.avg_score >= 6 ? '#f59e0b' : '#ef4444'} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </GlassCard>
                                </div>

                                <GlassCard className="p-0 overflow-hidden relative">
                                    <div className="p-6 border-b border-border bg-white/50 dark:bg-gray-900/50 backdrop-blur-md">
                                        <h3 className="text-lg font-bold text-text">Detailed Instructor Metrics</h3>
                                    </div>
                                    <div className="overflow-x-auto custom-scrollbar">
                                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/50">
                                            <thead className="bg-gray-50/80 dark:bg-gray-900/40">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Teacher</th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">ID</th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Subject</th>
                                                    <th className="px-6 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">Active Groups</th>
                                                    <th className="px-6 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">Tasks</th>
                                                    <th className="px-6 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">Completion Rate</th>
                                                    <th className="px-6 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">Avg Score</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50 bg-transparent">
                                                {teachers.map((t, idx) => (
                                                    <motion.tr
                                                        key={t.id}
                                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
                                                        className="hover:bg-primary/5 transition-colors"
                                                    >
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="font-bold text-text">{t.full_name}</div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted font-medium">{t.teacher_id}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full border border-blue-200 font-bold">{t.subject}</span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-center font-bold text-text-muted">{t.groups_active}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-center font-bold text-text-muted bg-gray-50/50 dark:bg-gray-900/20">{t.tasks_assigned}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                                    <div className="h-full bg-emerald-500" style={{ width: `${t.completion_rate}%` }}></div>
                                                                </div>
                                                                <span className="font-black text-emerald-600 dark:text-emerald-400 w-12">{t.completion_rate.toFixed(0)}%</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                                            <span className="font-black text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg">{t.avg_score.toFixed(1)}</span>
                                                        </td>
                                                    </motion.tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {teachers.length === 0 && (
                                            <div className="p-8 text-center text-gray-500">No teacher performance data found.</div>
                                        )}
                                    </div>
                                </GlassCard>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default AdminAnalytics;
