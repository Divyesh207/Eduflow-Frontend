import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar, ResponsiveContainer, Legend, Cell } from 'recharts';
import { motion } from 'framer-motion';
import GlassCard from '../../components/GlassCard';
import Skeleton from '../../components/Skeleton';
import { Users, GraduationCap, BookOpen, BarChart2, Link as LinkIcon, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const STAT_CONFIGS = [
    { key: 'Total Students', icon: GraduationCap, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10 dark:bg-blue-500/20', grad: 'from-blue-500 to-blue-400' },
    { key: 'Total Teachers', icon: Users, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-500/10 dark:bg-purple-500/20', grad: 'from-purple-500 to-purple-400' },
    { key: 'Active Groups', icon: LinkIcon, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', grad: 'from-emerald-500 to-emerald-400' },
    { key: 'Total Tasks', icon: BookOpen, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/10 dark:bg-orange-500/20', grad: 'from-orange-500 to-orange-400' },
];

const BAR_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-surface border border-border rounded-xl shadow-xl px-4 py-3 text-sm">
                <p className="font-bold text-text mb-1">{label}</p>
                <p className="text-primary font-semibold">{payload[0].value} {payload[0].name}</p>
            </div>
        );
    }
    return null;
};

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<any[]>([]);

    useEffect(() => {
        api.get('/admin/dashboard').then(res => {
            setStats(res.data.stats);
        }).catch(err => console.error(err));
    }, []);

    const chartData = stats.map(s => ({ name: s.label, count: s.value }));

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } };

    const quickLinks = [
        { label: 'Manage Students', path: '/admin/students', icon: GraduationCap, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30' },
        { label: 'Manage Teachers', path: '/admin/teachers', icon: Users, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/30' },
        { label: 'View Analytics', path: '/admin/analytics', icon: BarChart2, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
    ];

    return (
        <motion.div className="space-y-8" initial="hidden" animate="visible" variants={containerVariants}>
            <motion.div variants={itemVariants}>
                <h1 className="text-3xl font-extrabold text-text">Admin Dashboard</h1>
                <p className="text-text-muted mt-1">Overview of your institution's activity.</p>
            </motion.div>

            {/* Stats Cards */}
            <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {stats.length > 0 ? stats.map((stat, idx) => {
                    const config = STAT_CONFIGS.find(c => c.key === stat.label) || STAT_CONFIGS[idx % STAT_CONFIGS.length];
                    const Icon = config.icon;
                    return (
                        <motion.div key={idx} variants={itemVariants}>
                            <GlassCard className="h-full hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border border-border p-6">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-xs font-bold text-text-muted uppercase tracking-widest">{stat.label}</p>
                                        <p className="text-4xl font-extrabold text-text mt-3">{stat.value}</p>
                                    </div>
                                    <div className={`p-3 rounded-2xl ${config.bg}`}>
                                        <Icon className={`w-7 h-7 ${config.color}`} />
                                    </div>
                                </div>
                                <div className="mt-4 h-1.5 rounded-full bg-border overflow-hidden">
                                    <div className={`h-full rounded-full bg-gradient-to-r ${config.grad} opacity-70`} style={{ width: `${Math.min((stat.value / 50) * 100, 100)}%` }} />
                                </div>
                            </GlassCard>
                        </motion.div>
                    );
                }) : (
                    Array.from({ length: 4 }).map((_, idx) => (
                        <motion.div key={idx} variants={itemVariants}>
                            <GlassCard className="h-full border border-border p-6">
                                <Skeleton variant="text" width="60%" className="mb-4" />
                                <Skeleton variant="rectangular" height="3rem" width="40%" />
                                <Skeleton variant="rectangular" height="6px" width="100%" className="mt-4 rounded-full" />
                            </GlassCard>
                        </motion.div>
                    ))
                )}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart */}
                <motion.div variants={itemVariants} className="lg:col-span-2">
                    <GlassCard className="p-6 h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 bg-primary/10 rounded-xl">
                                <BarChart2 className="w-5 h-5 text-primary" />
                            </div>
                            <h3 className="text-xl font-bold text-text">System Overview</h3>
                        </div>
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
                                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} />
                                    <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '13px' }} />
                                    <Bar dataKey="count" name="Count" radius={[6, 6, 0, 0]} animationDuration={1000} maxBarSize={45}>
                                        {chartData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} fillOpacity={0.8} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </GlassCard>
                </motion.div>

                {/* Quick Links */}
                <motion.div variants={itemVariants}>
                    <GlassCard className="p-6 h-full">
                        <h3 className="text-xl font-bold text-text mb-6">Quick Access</h3>
                        <div className="space-y-3">
                            {quickLinks.map((link) => {
                                const Icon = link.icon;
                                return (
                                    <Link
                                        key={link.path}
                                        to={link.path}
                                        className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-all group"
                                    >
                                        <div className={`p-2.5 rounded-xl ${link.bg} transition-transform group-hover:scale-110`}>
                                            <Icon className={`w-5 h-5 ${link.color}`} />
                                        </div>
                                        <span className="font-bold text-text group-hover:text-primary transition-colors flex-1">{link.label}</span>
                                        <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                    </Link>
                                );
                            })}
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default AdminDashboard;
