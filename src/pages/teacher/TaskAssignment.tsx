import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Send, Calendar, Users, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../../components/GlassCard';

const TaskAssignment: React.FC = () => {
    const [groups, setGroups] = useState<any[]>([]);

    // Form State
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [deadline, setDeadline] = useState('');
    const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
    const [availableStudents, setAvailableStudents] = useState<any[]>([]);
    const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
    const [fileRequired, setFileRequired] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchGroups();
    }, []);

    // Fetch students when selected groups change
    useEffect(() => {
        if (selectedGroups.length === 1) {
            fetchGroupMembers(selectedGroups[0]);
        } else {
            setAvailableStudents([]);
            setSelectedStudentIds([]);
        }
    }, [selectedGroups]);

    const fetchGroups = async () => {
        try {
            const res = await api.get('/teacher/groups');
            setGroups(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchGroupMembers = async (groupId: number) => {
        try {
            const res = await api.get(`/teacher/mgmt/groups/${groupId}/members`);
            setAvailableStudents(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/teacher/tasks', {
                title,
                description,
                deadline: new Date(deadline).toISOString(),
                file_required: fileRequired,
                assigned_group_ids: selectedGroups,
                student_ids: selectedStudentIds.length > 0 ? selectedStudentIds : undefined
            });
            // Optional: Use a toast notification instead of alert
            setTitle('');
            setDescription('');
            setDeadline('');
            setSelectedGroups([]);
            setSelectedStudentIds([]);
        } catch (err: any) {
            alert('Error: ' + (err.response?.data?.detail || err.message));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGroupChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const options = Array.from(e.target.selectedOptions, option => Number(option.value));
        setSelectedGroups(options);
    };

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
    };

    return (
        <motion.div
            className="max-w-4xl mx-auto space-y-6"
            initial="hidden" animate="visible" variants={containerVariants}
        >
            <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl shadow-inner">
                    <ClipboardList className="w-8 h-8 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-extrabold text-text">
                        Assign New Task
                    </h1>
                    <p className="text-text-muted mt-1">Create an assignment and distribute it to your groups.</p>
                </div>
            </div>

            <GlassCard className="p-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Basic Info */}
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-text-muted mb-2">Task Title</label>
                            <input
                                type="text"
                                required
                                className="w-full bg-background/50 border border-border rounded-xl p-3.5 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-shadow text-text"
                                value={title} onChange={e => setTitle(e.target.value)}
                                placeholder="e.g. History Project - WWII"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-text-muted mb-2">Instructions & Description</label>
                            <textarea
                                className="w-full bg-background/50 border border-border rounded-xl p-3.5 h-36 resize-y focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-shadow text-text"
                                value={description} onChange={e => setDescription(e.target.value)}
                                placeholder="Enter detailed assignment instructions, requirements, and grading criteria..."
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Settings */}
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-text-muted mb-2 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-primary" /> Deadline
                                </label>
                                <input
                                    type="datetime-local"
                                    required
                                    className="w-full bg-surface border border-border text-text rounded-xl p-3 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-shadow"
                                    value={deadline} onChange={e => setDeadline(e.target.value)}
                                />
                            </div>

                            <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 p-4 rounded-xl flex items-start gap-3">
                                <div className="mt-0.5">
                                    <input
                                        type="checkbox"
                                        id="fileRequired"
                                        checked={fileRequired}
                                        onChange={e => setFileRequired(e.target.checked)}
                                        className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary dark:border-gray-600 dark:bg-gray-700 transition-colors cursor-pointer"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="fileRequired" className="font-semibold text-primary dark:text-primary-light cursor-pointer select-none block">File submission required</label>
                                    <p className="text-xs text-primary/70 dark:text-primary-light/70 mt-1">If unchecked, students only need to mark as "done".</p>
                                </div>
                            </div>
                        </div>

                        {/* Audience */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-text-muted mb-2 flex items-center gap-2">
                                    <Users className="w-4 h-4 text-secondary" /> Assign to Group(s)
                                </label>
                                <select
                                    multiple
                                    required
                                    className="w-full bg-surface border border-border text-text rounded-xl p-3 h-40 focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-shadow custom-scrollbar"
                                    value={selectedGroups.map(String)}
                                    onChange={handleGroupChange}
                                >
                                    {groups.map(g => (
                                        <option key={g.id} value={g.id} className="p-2 hover:bg-surface-hover rounded mb-1">
                                            {g.name} ({g.subject})
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs text-gray-500 mt-2">Hold <kbd className="px-1 border border-border rounded text-text-muted bg-background">Ctrl</kbd> or <kbd className="px-1 border border-border rounded text-text-muted bg-background">Cmd</kbd> to select multiple.</p>
                            </div>
                        </div>
                    </div>

                    {/* Individual Student Assignment (Only available if 1 group selected) */}
                    <AnimatePresence>
                        {selectedGroups.length === 1 && availableStudents.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="bg-gray-50/80 dark:bg-gray-800/50 p-6 rounded-xl border border-border shadow-sm mt-4">
                                    <label className="block text-sm font-bold text-text mb-1">Assign to Specific Students (Optional)</label>
                                    <p className="text-sm text-text-muted mb-4">Leave empty to assign to the entire selected group.</p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-56 overflow-y-auto custom-scrollbar pr-2">
                                        {availableStudents.map(student => (
                                            <label key={student.id} className={`flex items-center space-x-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedStudentIds.includes(student.id) ? 'bg-surface border-primary shadow-sm ring-1 ring-primary/20' : 'bg-surface/50 border-border hover:bg-surface-hover'}`}>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedStudentIds.includes(student.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedStudentIds([...selectedStudentIds, student.id]);
                                                        } else {
                                                            setSelectedStudentIds(selectedStudentIds.filter(id => id !== student.id));
                                                        }
                                                    }}
                                                    className="w-4 h-4 rounded text-primary focus:ring-primary border-border dark:bg-gray-700 transition-colors"
                                                />
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-text">{student.full_name}</span>
                                                    <span className="text-xs text-text-muted truncate w-32">{student.email}</span>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="pt-6 border-t border-border">
                        <button
                            type="submit"
                            disabled={selectedGroups.length === 0 || !title || !deadline || isSubmitting}
                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-secondary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/30 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            {isSubmitting ? (
                                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                                    <ClipboardList className="w-5 h-5 opacity-50" />
                                </motion.div>
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                            {isSubmitting ? 'Distributing Task...' : 'Publish Task Assignment'}
                        </button>
                    </div>
                </form>
            </GlassCard>
        </motion.div>
    );
};

export default TaskAssignment;
