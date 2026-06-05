import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Users, FileText, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../../components/GlassCard';
import Skeleton from '../../components/Skeleton';

const TeacherDashboard: React.FC = () => {
    const [stats, setStats] = useState({
        totalGroups: 0,
        pendingReviews: 0,
        totalTasks: 0
    });
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [groupsRes, submissionsRes, tasksRes] = await Promise.all([
                api.get('/teacher/groups'),
                api.get('/teacher/submissions?status=PENDING'),
                api.get('/teacher/tasks')
            ]);

            setStats({
                totalGroups: groupsRes.data.length,
                pendingReviews: submissionsRes.data.length,
                totalTasks: tasksRes.data.length
            });
            setTasks(tasksRes.data);
        } catch (error) {
            console.error("Error fetching dashboard stats:", error);
        } finally {
            setLoading(false);
        }
    };

    const cards = [
        { label: 'Active Groups', value: stats.totalGroups, icon: Users, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30', link: '/teacher/groups' },
        { label: 'Pending Reviews', value: stats.pendingReviews, icon: Clock, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/30', link: '/teacher/reviews' },
        { label: 'Total Tasks Assigned', value: stats.totalTasks, icon: FileText, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/30', link: '/teacher/tasks' },
    ];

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
            <motion.h1 variants={itemVariants} className="text-3xl font-extrabold text-text mb-8">
                Teacher Dashboard
            </motion.h1>

            <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {loading ? (
                    Array.from({ length: 3 }).map((_, idx) => (
                        <motion.div key={`skel-card-${idx}`} variants={itemVariants}>
                            <GlassCard className="h-full border border-border p-6 flex items-center justify-between">
                                <div className="space-y-3 w-1/2">
                                    <Skeleton variant="text" width="100%" />
                                    <Skeleton variant="rectangular" height="2.5rem" width="60%" />
                                </div>
                                <Skeleton variant="circular" width="4rem" height="4rem" />
                            </GlassCard>
                        </motion.div>
                    ))
                ) : (
                    cards.map((card, idx) => (
                        <motion.div key={idx} variants={itemVariants}>
                            <Link to={card.link} className="block group">
                                <GlassCard className="h-full hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border-l-4 border-l-transparent group-hover:border-l-primary pt-6 pb-6 pr-6 pl-5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-text-muted uppercase tracking-wider">{card.label}</p>
                                            <p className="text-4xl font-extrabold text-text mt-3">{card.value}</p>
                                        </div>
                                        <div className={`p-4 rounded-2xl ${card.bg}`}>
                                            <card.icon className={`w-8 h-8 ${card.color}`} />
                                        </div>
                                    </div>
                                </GlassCard>
                            </Link>
                        </motion.div>
                    ))
                )}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active Assignments List */}
                <motion.div variants={itemVariants} className="lg:col-span-2">
                    <GlassCard className="p-6 h-full">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-text flex items-center gap-2">
                                <FileText className="w-6 h-6 text-primary" /> Active Assignments
                            </h2>
                            <Link to="/teacher/tasks" className="text-sm font-medium text-primary hover:text-primary-dark flex items-center gap-1 transition-colors">
                                View all <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>

                        <div className="space-y-4 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                            {loading ? (
                                Array.from({ length: 4 }).map((_, idx) => (
                                    <div key={`skel-task-${idx}`} className="p-5 border border-border rounded-xl bg-surface/50">
                                        <div className="flex justify-between items-start">
                                            <div className="space-y-2 w-2/3">
                                                <Skeleton variant="text" width="80%" className="h-5" />
                                                <Skeleton variant="text" width="40%" />
                                            </div>
                                            <Skeleton variant="rectangular" width="80px" height="24px" className="rounded-full" />
                                        </div>
                                    </div>
                                ))
                            ) : tasks.length > 0 ? tasks.map((task) => (
                                <div key={task.id} className="p-5 border border-border rounded-2xl bg-surface/50 hover:bg-surface-hover hover:border-primary/30 transition-all group relative overflow-hidden shadow-sm hover:shadow-md">
                                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary/10 group-hover:bg-primary transition-all"></div>
                                    <div className="flex justify-between items-center pl-4">
                                        <div className="space-y-1">
                                            <h3 className="font-bold text-text text-lg group-hover:text-primary transition-colors">{task.title}</h3>
                                            <div className="flex items-center gap-4">
                                                <p className="text-xs text-text-muted flex items-center gap-1.5">
                                                    <Users className="w-3.5 h-3.5" /> {task.group_name}
                                                </p>
                                                <p className="text-xs text-text-muted flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5" /> Due {new Date(task.deadline).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <button className="p-2 rounded-xl bg-primary/5 text-primary opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-white">
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-10 bg-background/30 rounded-xl border border-dashed border-border">
                                    <FileText className="w-10 h-10 text-text-muted mx-auto mb-3" />
                                    <p className="text-text-muted font-medium">No active assignments in this view.</p>
                                    <Link to="/teacher/tasks" className="text-primary hover:underline text-sm mt-2 inline-block">Create your first task</Link>
                                </div>
                            )}
                        </div>
                    </GlassCard>
                </motion.div>

                {/* Quick Actions */}
                <motion.div variants={itemVariants}>
                    <GlassCard className="p-6 h-full bg-gradient-to-b from-white to-gray-50 dark:from-gray-900/80 dark:to-gray-900/40">
                        <h2 className="text-xl font-bold text-text mb-6">Quick Actions</h2>
                        <div className="space-y-4">
                            <Link to="/teacher/tasks" className="flex items-center p-4 bg-surface rounded-2xl border border-border hover:border-primary dark:hover:border-primary hover:shadow-xl hover:-translate-y-1 transition-all group">
                                <div className="p-3 bg-purple-500/10 dark:bg-purple-500/20 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                                    <FileText className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div className="flex-1">
                                    <span className="font-bold text-text block group-hover:text-primary transition-colors">Assign New Task</span>
                                    <p className="text-xs text-text-muted mt-0.5 font-medium">Create assignments for groups</p>
                                </div>
                                <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-primary transition-colors" />
                            </Link>

                            <Link to="/teacher/groups" className="flex items-center p-4 bg-surface rounded-2xl border border-border hover:border-primary dark:hover:border-primary hover:shadow-xl hover:-translate-y-1 transition-all group">
                                <div className="p-3 bg-blue-500/10 dark:bg-blue-500/20 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                                    <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="flex-1">
                                    <span className="font-bold text-text block group-hover:text-primary transition-colors">Manage Groups</span>
                                    <p className="text-xs text-text-muted mt-0.5 font-medium">Add students & view members</p>
                                </div>
                                <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-primary transition-colors" />
                            </Link>

                            <Link to="/teacher/reviews" className="flex items-center p-4 bg-surface rounded-2xl border border-border hover:border-orange-500 dark:hover:border-orange-500 hover:shadow-xl hover:-translate-y-1 transition-all group">
                                <div className="p-3 bg-orange-500/10 dark:bg-orange-500/20 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                                    <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div className="flex-1">
                                    <span className="font-bold text-text block group-hover:text-orange-500 transition-colors">Submissions</span>
                                    <p className="text-xs text-text-muted mt-0.5 font-medium">Review pending work</p>
                                </div>
                                <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-orange-500 transition-colors" />
                            </Link>
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default TeacherDashboard;
