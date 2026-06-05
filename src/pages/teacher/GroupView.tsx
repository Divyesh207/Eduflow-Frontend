import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Users, Plus, UserPlus, BookOpen, Download, Search, Activity, UserCheck, Star, Trash2, XCircle, ChevronLeft } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../../components/GlassCard';

const GroupView: React.FC = () => {
    const navigate = useNavigate();
    const [groups, setGroups] = useState<any[]>([]);
    const [selectedGroup, setSelectedGroup] = useState<any>(null);
    const [members, setMembers] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Forms
    const [showCreateGroup, setShowCreateGroup] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [eligibleStudents, setEligibleStudents] = useState<any[]>([]);
    const [showEligibleList, setShowEligibleList] = useState(false);

    useEffect(() => {
        fetchGroups();
    }, []);

    useEffect(() => {
        if (selectedGroup) {
            fetchMembers(selectedGroup.id);
            fetchEligibleStudents(selectedGroup.id);
        }
    }, [selectedGroup]);

    const fetchGroups = async () => {
        try {
            const res = await api.get('/teacher/groups');
            setGroups(res.data);
            if (res.data.length > 0 && !selectedGroup) {
                setSelectedGroup(res.data[0]);
            }
        } catch (err) {
            console.error("Failed to fetch groups", err);
        }
    };

    const fetchMembers = async (groupId: number) => {
        try {
            const res = await api.get(`/teacher/mgmt/groups/${groupId}/members`);
            setMembers(res.data);
        } catch (err) {
            console.error("Failed to fetch members", err);
        }
    };

    const fetchEligibleStudents = async (groupId: number) => {
        try {
            const res = await api.get('/teacher/mgmt/eligible-students', { params: { group_id: groupId } });
            setEligibleStudents(res.data);
        } catch (err) {
            console.error("Failed to fetch eligible students", err);
        }
    };

    const handleCreateGroup = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/teacher/mgmt/groups', { name: newGroupName });
            // Optional toast
            setShowCreateGroup(false);
            setNewGroupName('');
            fetchGroups();
        } catch (err: any) {
            alert('Error: ' + (err.response?.data?.detail || err.message));
        }
    };

    const handleAddMember = async (e?: React.FormEvent, email?: string) => {
        if (e) e.preventDefault();
        const targetEmail = email || newMemberEmail;
        if (!selectedGroup || !targetEmail) return;
        
        try {
            const res = await api.post('/teacher/mgmt/groups/members', {
                group_id: selectedGroup.id,
                student_email: targetEmail
            });
            if (res.data.success) {
                if (!email) setNewMemberEmail('');
                fetchMembers(selectedGroup.id);
                fetchEligibleStudents(selectedGroup.id);
            } else {
                alert(res.data.message);
            }
        } catch (err: any) {
            alert('Error: ' + (err.response?.data?.detail || err.message));
        }
    };

    const handleRemoveMember = async (studentId: number) => {
        if (!selectedGroup) return;
        if (!confirm("Are you sure you want to remove this student from the group?")) return;
        
        try {
            await api.delete(`/teacher/mgmt/groups/${selectedGroup.id}/members/${studentId}`);
            fetchMembers(selectedGroup.id);
            fetchEligibleStudents(selectedGroup.id);
        } catch (err: any) {
            alert('Error: ' + (err.response?.data?.detail || err.message));
        }
    };

    const handleDownloadPDF = () => {
        if (!selectedGroup) return;
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.text(`Group Report: ${selectedGroup.name}`, 14, 20);
        doc.setFontSize(12);
        doc.text(`Subject: ${selectedGroup.subject} | Year: ${selectedGroup.year}`, 14, 30);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 38);

        // Table
        const tableColumn = ["Student Name", "Email", "Tasks Completed", "Avg Score", "Punctuality"];
        const tableRows = members.map(m => [
            m.full_name,
            m.email,
            `${m.tasks_completed} / ${m.total_tasks}`,
            m.score,
            m.punctuality
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 45,
        });

        doc.save(`${selectedGroup.name}_report.pdf`);
    };

    const filteredMembers = members.filter(m =>
        m.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email?.toLowerCase().includes(searchQuery.toLowerCase())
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
            className="flex flex-col lg:flex-row h-[calc(100vh-8rem)] gap-6 max-w-7xl mx-auto relative"
            initial="hidden" animate="visible" variants={containerVariants}
        >
            {/* Left: Group List */}
            <motion.div 
                variants={itemVariants} 
                className={clsx(
                    "w-full lg:w-1/3 flex flex-col h-full",
                    selectedGroup && "hidden lg:flex"
                )}
            >
                <GlassCard className="p-6 flex flex-col h-full overflow-hidden">
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
                        <h2 className="text-xl font-bold text-text flex items-center gap-2">
                            <Users className="text-primary w-6 h-6" /> My Groups
                        </h2>
                        <button
                            onClick={() => setShowCreateGroup(!showCreateGroup)}
                            className="p-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors shadow-sm"
                            title="Create new group"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>

                    <AnimatePresence>
                        {showCreateGroup && (
                            <motion.form
                                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                onSubmit={handleCreateGroup}
                                className="space-y-3 p-4 bg-gray-50/50 dark:bg-gray-800/30 rounded-xl border border-border/50 overflow-hidden"
                            >
                                <input
                                    type="text"
                                    placeholder="Group Name (e.g. Class X - A)"
                                    className="w-full rounded-lg bg-surface border-border text-text p-2.5 text-sm focus:ring-2 focus:ring-primary outline-none transition-shadow"
                                    value={newGroupName}
                                    onChange={e => setNewGroupName(e.target.value)}
                                    required
                                />
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setShowCreateGroup(false)} className="flex-1 bg-surface border border-border text-text-muted py-2 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                                    <button type="submit" className="flex-1 bg-gradient-to-r from-primary to-secondary text-white py-2 rounded-lg text-sm font-medium shadow-md shadow-primary/20 hover:shadow-lg transition-all">Create</button>
                                </div>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                        {groups.map(group => (
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                key={group.id}
                                onClick={() => setSelectedGroup(group)}
                                className={`p-4 rounded-xl cursor-pointer transition-all border ${selectedGroup?.id === group.id ? 'border-primary bg-primary/5 shadow-md shadow-primary/5' : 'border-border hover:border-primary/30 hover:bg-gray-50/50 dark:hover:bg-gray-800/50'}`}
                            >
                                <h3 className="font-bold text-text text-base">{group.name}</h3>
                                <p className="text-xs text-text-muted mt-1 flex items-center gap-1.5">
                                    <BookOpen className="w-3 h-3" /> {group.subject} <span className="mx-1">•</span> {group.year}
                                </p>
                            </motion.div>
                        ))}
                        {groups.length === 0 && (
                            <div className="text-center py-10 text-gray-400 flex flex-col items-center">
                                <Users className="w-10 h-10 mb-2 opacity-20" />
                                <p className="text-sm">No groups available</p>
                            </div>
                        )}
                    </div>
                </GlassCard>
            </motion.div>

            {/* Right: Group Details */}
            <motion.div 
                variants={itemVariants} 
                className={clsx(
                    "w-full lg:w-2/3 h-full",
                    !selectedGroup && "hidden lg:block"
                )}
            >
                <GlassCard className="p-0 overflow-hidden flex flex-col h-full relative">
                    {selectedGroup ? (
                        <div className="h-full flex flex-col">
                            {/* Header */}
                            <header className="p-6 border-b border-border bg-white/50 dark:bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
                                <button 
                                    onClick={() => setSelectedGroup(null)}
                                    className="lg:hidden mb-4 flex items-center gap-2 text-primary font-bold text-sm bg-primary/5 px-3 py-1.5 rounded-lg"
                                >
                                    <ChevronLeft className="w-4 h-4" /> Back to Groups
                                </button>
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                    <div>
                                        <h2 className="text-2xl font-extrabold text-text">{selectedGroup.name}</h2>
                                        <p className="text-text-muted flex items-center gap-2 mt-1 font-medium">
                                            {selectedGroup.subject} <span className="bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 rounded-full text-xs">{selectedGroup.year}</span>
                                        </p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleDownloadPDF}
                                            title="Export Report"
                                            className="flex items-center justify-center p-2.5 bg-surface border border-border text-text-muted rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-colors"
                                        >
                                            <Download className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => navigate('/teacher/tasks')}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-medium shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                                        >
                                            <BookOpen className="w-4 h-4" /> Assign Task
                                        </button>
                                    </div>
                                </div>
                            </header>

                            <div className="p-6 flex-1 overflow-y-auto custom-scrollbar flex flex-col space-y-8">
                                {/* Analytics Summary */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="p-5 bg-gradient-to-br from-blue-50/50 to-blue-100/30 dark:from-blue-900/10 dark:to-blue-800/20 rounded-2xl border border-blue-100/50 dark:border-blue-800/30 shadow-sm">
                                        <div className="flex items-center gap-2 mb-2"><UserCheck className="w-5 h-5 text-blue-500" /><p className="text-sm text-blue-700 dark:text-blue-400 font-semibold">Total Students</p></div>
                                        <p className="text-3xl font-black text-text">{members.length}</p>
                                    </div>
                                    <div className="p-5 bg-gradient-to-br from-green-50/50 to-green-100/30 dark:from-green-900/10 dark:to-green-800/20 rounded-2xl border border-green-100/50 dark:border-green-800/30 shadow-sm">
                                        <div className="flex items-center gap-2 mb-2"><Activity className="w-5 h-5 text-green-500" /><p className="text-sm text-green-700 dark:text-green-400 font-semibold">Avg Completion</p></div>
                                        <p className="text-3xl font-black text-text">
                                            {members.length > 0
                                                ? Math.round(members.reduce((acc, m) => acc + (m.tasks_completed / (m.total_tasks || 1)), 0) / members.length * 100)
                                                : 0}%
                                        </p>
                                    </div>
                                    <div className="p-5 bg-gradient-to-br from-purple-50/50 to-purple-100/30 dark:from-purple-900/10 dark:to-purple-800/20 rounded-2xl border border-purple-100/50 dark:border-purple-800/30 shadow-sm">
                                        <div className="flex items-center gap-2 mb-2"><Star className="w-5 h-5 text-purple-500" /><p className="text-sm text-purple-700 dark:text-purple-400 font-semibold">Avg Class Score</p></div>
                                        <p className="text-3xl font-black text-text">
                                            {members.length > 0
                                                ? (members.reduce((acc, m) => acc + (m.score || 0), 0) / members.length).toFixed(1)
                                                : 0}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col flex-1 pb-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                                        <h3 className="text-lg font-bold flex items-center gap-2 text-text">
                                            <Users className="w-5 h-5 text-primary" /> Members Directory
                                        </h3>

                                        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                                            <div className="relative">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                                <input
                                                    type="text"
                                                    placeholder="Search..."
                                                    value={searchQuery}
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                    className="pl-9 pr-4 py-2 w-full sm:w-48 rounded-xl bg-background/50 border border-border text-sm focus:ring-2 focus:ring-primary outline-none transition-shadow text-text"
                                                />
                                            </div>
                                            <div className="relative">
                                                <button
                                                    onClick={() => setShowEligibleList(!showEligibleList)}
                                                    className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors text-sm font-bold border border-primary/20"
                                                >
                                                    <UserPlus className="w-4 h-4" /> Browse Students
                                                </button>
                                                
                                                <AnimatePresence>
                                                    {showEligibleList && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: 10 }}
                                                            className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-gray-900 border border-border rounded-2xl shadow-2xl z-50 p-4 max-h-80 overflow-y-auto custom-scrollbar"
                                                        >
                                                            <div className="flex justify-between items-center mb-4 pb-2 border-b border-border">
                                                                <h4 className="text-xs font-black uppercase tracking-widest text-text-muted">Eligible Students</h4>
                                                                <button onClick={() => setShowEligibleList(false)} className="text-text-muted hover:text-text">
                                                                    <XCircle className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                            <div className="space-y-2">
                                                                {eligibleStudents.length === 0 ? (
                                                                    <p className="text-xs text-text-muted text-center py-4">No other students available in your department/year.</p>
                                                                ) : (
                                                                    eligibleStudents.map(s => (
                                                                        <div key={s.id} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors border border-transparent hover:border-border">
                                                                            <div className="flex flex-col">
                                                                                <span className="text-xs font-bold text-text truncate max-w-[140px]">{s.full_name}</span>
                                                                                <span className="text-[10px] text-text-muted truncate max-w-[140px]">{s.email}</span>
                                                                            </div>
                                                                            <button
                                                                                onClick={() => { handleAddMember(undefined, s.email); setShowEligibleList(false); }}
                                                                                className="p-1.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                                                                            >
                                                                                <Plus className="w-3 h-3" />
                                                                            </button>
                                                                        </div>
                                                                    ))
                                                                )}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                            <form onSubmit={(e) => handleAddMember(e)} className="flex gap-2">
                                                <input
                                                    type="email"
                                                    placeholder="Add student email..."
                                                    className="w-full border rounded-xl p-2 text-sm bg-background/50 border-border focus:ring-2 focus:ring-primary outline-none text-text"
                                                    value={newMemberEmail}
                                                    onChange={e => setNewMemberEmail(e.target.value)}
                                                    required
                                                />
                                                <button type="submit" className="bg-primary text-white p-2 rounded-xl border border-primary hover:bg-primary-dark transition-colors shadow-sm" title="Add Member">
                                                    <UserPlus className="w-5 h-5" />
                                                </button>
                                            </form>
                                        </div>
                                    </div>

                                    <div className="flex-1 overflow-x-auto rounded-xl border border-border shadow-sm">
                                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                                            <thead className="bg-gray-50/80 dark:bg-gray-800/50 sticky top-0 backdrop-blur-sm z-10">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-xs font-black text-text-muted uppercase tracking-wider">Student Info</th>
                                                    <th className="px-6 py-4 text-left text-xs font-black text-text-muted uppercase tracking-wider">Activity</th>
                                                    <th className="px-6 py-4 text-left text-xs font-black text-text-muted uppercase tracking-wider">Performance</th>
                                                    <th className="px-6 py-4 text-right text-xs font-black text-text-muted uppercase tracking-wider">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white/30 dark:bg-gray-900/30 divide-y divide-gray-100 dark:divide-gray-800">
                                                {filteredMembers.map(member => (
                                                    <tr key={member.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                                                    {member.full_name.charAt(0)}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-bold text-text">{member.full_name}</span>
                                                                    <span className="text-xs text-text-muted">{member.email}</span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex flex-col gap-1">
                                                                <span className="text-sm font-medium text-text-muted">
                                                                    {member.tasks_completed} <span className="text-text-muted">/ {member.total_tasks} Tasks</span>
                                                                </span>
                                                                <div className="w-24 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                                                    <div className="h-full bg-primary rounded-full" style={{ width: `${member.total_tasks ? (member.tasks_completed / member.total_tasks) * 100 : 0}%` }}></div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-3">
                                                                <span className={`px-2.5 py-1 inline-flex text-xs font-bold rounded-lg border ${member.score >= 7 ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:border-green-800' : member.score >= 4 ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-800' : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:border-red-800'}`}>
                                                                    Score: {member.score || 0}/10
                                                                </span>
                                                                <span className="text-xs font-medium text-text-muted bg-background px-2 py-1 rounded-lg">
                                                                    Punctuality: {member.punctuality || '0%'}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                                            <button
                                                                onClick={() => handleRemoveMember(member.id)}
                                                                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                                title="Remove from group"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {filteredMembers.length === 0 && (
                                                    <tr>
                                                        <td colSpan={3} className="px-6 py-10 text-center text-sm text-text-muted">
                                                            <div className="flex flex-col items-center justify-center">
                                                                <Users className="w-8 h-8 opacity-20 mb-2" />
                                                                <p>No members found</p>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50/50 dark:bg-gray-900/20">
                            <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ repeat: Infinity, duration: 5 }}>
                                <Users className="w-20 h-20 mb-4 opacity-10" />
                            </motion.div>
                            <h3 className="text-xl font-bold text-gray-600 dark:text-gray-300 mb-2">Manage Your Groups</h3>
                            <p className="max-w-xs text-sm">Select a group from the list to view its members, track performance, and generate reports.</p>
                        </div>
                    )}
                </GlassCard>
            </motion.div>
        </motion.div>
    );
};

export default GroupView;
