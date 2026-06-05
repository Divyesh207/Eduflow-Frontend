import React, { useState } from 'react';
import api from "../../api/axios";
import { UserPlus, Trash2, Search, Eye, EyeOff, Copy, Check, KeyRound, BookOpen, X, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../../components/GlassCard';
import Skeleton from '../../components/Skeleton';

const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, teacherName }: { isOpen: boolean, onClose: () => void, onConfirm: () => void, teacherName: string }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-surface border border-border rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <Trash2 className="w-32 h-32 text-red-600" />
                        </div>
                        <div className="relative z-10 text-center">
                            <div className="w-20 h-20 rounded-3xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-8 mx-auto shadow-inner">
                                <Trash2 className="w-10 h-10 text-red-600" />
                            </div>
                            <h3 className="text-3xl font-black text-text mb-4 tracking-tight">Delete Teacher?</h3>
                            <p className="text-text-muted mb-10 leading-relaxed text-lg">
                                Are you sure you want to remove <span className="font-bold text-text underline decoration-red-500/30">{teacherName}</span>? This will permanently delete all associated data.
                            </p>
                            <div className="flex gap-4">
                                <button 
                                    onClick={onClose}
                                    className="flex-1 px-8 py-4 rounded-2xl border border-border font-bold text-text hover:bg-gray-100 dark:hover:bg-gray-800 transition-all active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={onConfirm}
                                    className="flex-1 px-8 py-4 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 font-bold text-white shadow-xl shadow-red-500/20 transition-all active:scale-95"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};



const TeacherRegister: React.FC = () => {
    const [formData, setFormData] = useState({
        full_name: '',
        teacher_id: '',
        email: '',
        password: '',
        subject_name: '',
        academic_year: '2024-2025',
        year_of_study: 1,
        department: ''
    });
    const [departments, setDepartments] = useState<string[]>([]);
    const [teachers, setTeachers] = useState<any[]>([]);
    const [msg, setMsg] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [showFormPass, setShowFormPass] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean, teacherId: number | null, teacherName: string }>({ 
        isOpen: false, 
        teacherId: null, 
        teacherName: '' 
    });

    const fetchTeachers = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/admin/teachers/list');
            setTeachers(res.data);
        } catch (err) {
            console.error("Failed to fetch teachers", err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await api.get('/admin/departments');
            setDepartments(res.data);
        } catch (err) {
            console.error("Failed to fetch departments", err);
        }
    };

    React.useEffect(() => {
        fetchTeachers();
        fetchDepartments();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/admin/teachers', formData);
            setMsg('Teacher registered successfully!');

            setFormData({ full_name: '', teacher_id: '', email: '', password: '', subject_name: '', academic_year: '2024-2025', year_of_study: 1, department: '' });
            fetchTeachers();
            fetchDepartments();
            setTimeout(() => setMsg(''), 4000);
        } catch (err: any) {
            setMsg('Error: ' + (err.response?.data?.detail || err.message));
        }
    };

    const handleDelete = (teacher: any) => {
        setDeleteModal({ isOpen: true, teacherId: teacher.id, teacherName: teacher.full_name });
    };

    const confirmDelete = async () => {
        if (!deleteModal.teacherId) return;
        try {
            await api.delete(`/admin/users/${deleteModal.teacherId}`);
            setDeleteModal({ isOpen: false, teacherId: null, teacherName: '' });
            fetchTeachers();
        } catch (err: any) {
            alert('Failed to delete: ' + (err.response?.data?.detail || err.message));
        }
    };

    const copyToClipboard = (id: number, text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        });
    };

    const filteredTeachers = teachers.filter(t =>
        t.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.subject_name && t.subject_name.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } };
    const inputClasses = "mt-1 block w-full rounded-xl bg-background/50 border border-border text-text shadow-sm p-3 focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all outline-none text-sm";
    const labelClasses = "block text-sm font-semibold text-text-muted";

    return (
        <motion.div className="max-w-6xl mx-auto space-y-8" initial="hidden" animate="visible" variants={containerVariants}>
            <motion.div variants={itemVariants} className="flex items-center justify-between">
                <h1 className="text-3xl font-extrabold text-text flex items-center gap-3">
                    <BookOpen className="text-primary w-8 h-8" /> Teacher Management
                </h1>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Registration Form */}
                <motion.div variants={itemVariants} className="lg:col-span-1">
                    <GlassCard className="p-6">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-text pb-4 border-b border-border">
                            <UserPlus className="text-primary w-5 h-5" /> Register New Teacher
                        </h2>

                        {msg && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                                className={`p-4 mb-6 rounded-xl text-sm font-medium ${msg.includes('Error') ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50' : 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800/50'}`}
                            >
                                {msg}
                            </motion.div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className={labelClasses}>Full Name</label>
                                <input type="text" required className={inputClasses} placeholder="Aditya Shinde"
                                    value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClasses}>Teacher ID</label>
                                    <input type="text" required className={inputClasses} placeholder="TCH123"
                                        value={formData.teacher_id} onChange={e => setFormData({ ...formData, teacher_id: e.target.value })} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Subject</label>
                                    <input type="text" required className={inputClasses} placeholder="Mathematics"
                                        value={formData.subject_name} onChange={e => setFormData({ ...formData, subject_name: e.target.value })} />
                                </div>
                            </div>

                            <div>
                                <label className={labelClasses}>Email Address</label>
                                <input type="email" required className={inputClasses} placeholder="aditya@example.com"
                                    value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                            <div>
                                <label className={labelClasses}>Password</label>
                                <div className="relative mt-1">
                                    <input
                                        type={showFormPass ? 'text' : 'password'}
                                        required
                                        className="block w-full rounded-xl bg-background/50 border border-border text-text shadow-sm p-3 pr-10 focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all outline-none text-sm"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <button type="button" onClick={() => setShowFormPass(s => !s)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-primary transition-colors"
                                        tabIndex={-1}
                                    >
                                        {showFormPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                             <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClasses}>Academic Year</label>
                                    <input type="text" required className={inputClasses}
                                        value={formData.academic_year} onChange={e => setFormData({ ...formData, academic_year: e.target.value })} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Year of Study</label>
                                    <select 
                                        required 
                                        className={inputClasses}
                                        value={formData.year_of_study} 
                                        onChange={e => setFormData({ ...formData, year_of_study: parseInt(e.target.value) })}
                                    >
                                        <option value={1}>1st Year</option>
                                        <option value={2}>2nd Year</option>
                                        <option value={3}>3rd Year</option>
                                        <option value={4}>4th Year</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className={labelClasses}>Department</label>
                                <input 
                                    type="text" 
                                    list="dept-list-teacher"
                                    required 
                                    className={inputClasses} 
                                    placeholder="e.g. Mechanical"
                                    value={formData.department} 
                                    onChange={e => setFormData({ ...formData, department: e.target.value })} 
                                />
                                <datalist id="dept-list-teacher">
                                    {departments.map(d => <option key={d} value={d} />)}
                                </datalist>
                            </div>

                            <button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 mt-2 rounded-xl shadow-md shadow-primary/30 hover:shadow-lg hover:-translate-y-0.5 transition-all">
                                Register Teacher
                            </button>
                        </form>
                    </GlassCard>
                </motion.div>

                {/* Teachers Table */}
                <motion.div variants={itemVariants} className="lg:col-span-2">
                    <GlassCard className="p-0 overflow-hidden h-full flex flex-col">
                        <div className="p-6 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <h3 className="text-xl font-bold text-text">
                                Teachers <span className="text-sm font-medium text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full ml-2">{teachers.length}</span>
                            </h3>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search teachers..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 pr-4 py-2 w-full md:w-56 rounded-xl bg-background/50 border border-border text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-shadow text-text"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto flex-1">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                                <thead className="bg-gray-50/50 dark:bg-gray-800/30">
                                    <tr>
                                        <th className="px-5 py-3.5 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Teacher</th>
                                        <th className="px-5 py-3.5 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Department</th>
                                        <th className="px-5 py-3.5 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                                            <span className="flex items-center gap-1"><KeyRound className="w-3 h-3" /> Credentials</span>
                                        </th>
                                        <th className="px-5 py-3.5 text-right text-xs font-bold text-text-muted uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {isLoading ? (
                                        Array.from({ length: 3 }).map((_, idx) => (
                                            <tr key={`skeleton-${idx}`}>
                                                <td className="px-5 py-4"><div className="flex items-center gap-3"><Skeleton variant="circular" width="2.5rem" height="2.5rem" /><div className="space-y-1.5 w-32"><Skeleton variant="text" width="100%" /><Skeleton variant="text" width="70%" /></div></div></td>
                                                <td className="px-5 py-4"><div className="space-y-1.5 w-24"><Skeleton variant="text" width="80%" /><Skeleton variant="text" width="50%" /></div></td>
                                                <td className="px-5 py-4"><Skeleton variant="rectangular" width="90px" height="28px" className="rounded-lg" /></td>
                                                <td className="px-5 py-4 text-right"><Skeleton variant="rectangular" width="2rem" height="2rem" className="ml-auto rounded-lg" /></td>
                                            </tr>
                                        ))
                                    ) : filteredTeachers.length > 0 ? (
                                        filteredTeachers.map((teacher) => (
                                            <tr key={teacher.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group">
                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-9 w-9 flex-shrink-0 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold text-sm">
                                                            {teacher.full_name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-bold text-text">{teacher.full_name}</div>
                                                            <div className="text-xs text-text-muted">{teacher.department || 'General'}</div>
                                                            <div className="text-xs text-text-muted truncate max-w-[120px]">{teacher.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-semibold text-text">{teacher.subject_name || 'Unassigned'}</div>
                                                    <div className="text-xs text-text-muted mt-0.5">ID: <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-[10px]">{teacher.teacher_id || 'N/A'}</span></div>
                                                </td>
                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    {teacher.plain_password ? (
                                                        <button
                                                            onClick={() => copyToClipboard(teacher.id, teacher.plain_password)}
                                                            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors"
                                                        >
                                                            {copiedId === teacher.id ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> {teacher.plain_password}</>}
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs text-text-muted italic">Not available</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 whitespace-nowrap text-right">
                                                    <button
                                                        onClick={() => handleDelete(teacher)}
                                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                                        title="Delete Teacher"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center">
                                                <div className="flex flex-col items-center justify-center text-text-muted">
                                                    <Search className="w-10 h-10 mb-3 opacity-20" />
                                                    <p className="text-sm font-medium">No teachers found</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                </motion.div>
            </div>

            <DeleteConfirmModal 
                isOpen={deleteModal.isOpen} 
                onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
                onConfirm={confirmDelete}
                teacherName={deleteModal.teacherName}
            />
        </motion.div>
    );
};

export default TeacherRegister;
