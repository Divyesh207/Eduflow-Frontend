import React from 'react';
import { Layout, LogOut, BookOpen, Users, BarChart, CheckSquare, MessageSquare, FileText, PieChart, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link, Outlet, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import ThemeToggle from '../components/ThemeToggle';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

export const DashboardLayout: React.FC = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
    const [isCollapsed, setIsCollapsed] = useState(window.innerWidth >= 1024);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
            if (window.innerWidth >= 1024) {
                setIsMobileMenuOpen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const navItems = [
        { label: 'Dashboard', path: '/dashboard', icon: BarChart, roles: ['ADMIN', 'TEACHER', 'STUDENT'], group: 'MAIN' },
        { label: 'Analytics', path: '/admin/analytics', icon: PieChart, roles: ['ADMIN'], group: 'MANAGEMENT' },
        { label: 'Teachers', path: '/admin/teachers', icon: Users, roles: ['ADMIN'], group: 'MANAGEMENT' },
        { label: 'Students', path: '/admin/students', icon: Users, roles: ['ADMIN'], group: 'MANAGEMENT' },
        { label: 'Groups', path: '/teacher/groups', icon: Users, roles: ['TEACHER'], group: 'MAIN' },
        { label: 'Assignments', path: '/teacher/tasks', icon: BookOpen, roles: ['TEACHER'], group: 'MAIN' },
        { label: 'Reviews', path: '/teacher/reviews', icon: CheckSquare, roles: ['TEACHER'], group: 'MAIN' },
        { label: 'Resources', path: '/teacher/resources', icon: FileText, roles: ['TEACHER'], group: 'TOOLS' },
        { label: 'Tasks', path: '/student/tasks', icon: BookOpen, roles: ['STUDENT'], group: 'MAIN' },
        { label: 'Resources', path: '/student/resources', icon: FileText, roles: ['STUDENT'], group: 'TOOLS' },
        { label: 'Chat', path: '/chat', icon: MessageSquare, roles: ['TEACHER', 'STUDENT'], group: 'TOOLS' },
    ];

    const filteredNav = navItems.filter(item => user && item.roles.includes(user.role));

    // Group nav items by their group label
    const groupedNav = filteredNav.reduce<Record<string, typeof filteredNav>>((acc, item) => {
        const g = item.group || 'MAIN';
        if (!acc[g]) acc[g] = [];
        acc[g].push(item);
        return acc;
    }, {});

    const sidebarContent = (
        <motion.div 
            animate={{ 
                width: (isCollapsed && !isHovered && !isMobile) ? 80 : 288,
                boxShadow: (isCollapsed && isHovered && !isMobile) ? "20px 0 50px rgba(0,0,0,0.15)" : "none"
            }}
            onMouseEnter={() => !isMobile && setIsHovered(true)}
            onMouseLeave={() => !isMobile && setIsHovered(false)}
            className={clsx(
                "flex flex-col h-full bg-surface border-r border-border overflow-hidden transition-colors duration-300",
                isCollapsed && isHovered && !isMobile ? "absolute left-0 top-0 z-50 shadow-2xl" : "relative"
            )}
        >
            <div className={clsx(
                "px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-br from-primary/5 to-secondary/5 h-20",
                isCollapsed && !isHovered && !isMobile && "px-0 justify-center"
            )}>
                <Link to="/dashboard" className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-md flex-shrink-0">
                        <Layout className="w-6 h-6 text-white" />
                    </div>
                    <AnimatePresence>
                        {(!isCollapsed || isHovered || isMobile) && (
                            <motion.span 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-tight whitespace-nowrap"
                            >
                                EduFlow
                            </motion.span>
                        )}
                    </AnimatePresence>
                </Link>
                {isMobile && (
                    <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden p-2 text-gray-500 hover:text-text dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                )}
            </div>

            <nav className={clsx(
                "flex-1 px-3 py-4 space-y-4 overflow-y-auto overflow-x-hidden scrollbar-hide",
                isCollapsed && !isHovered && !isMobile ? "scrollbar-hide" : "custom-scrollbar"
            )}>
                {Object.entries(groupedNav).map(([group, items]) => (
                    <div key={group} className="space-y-1">
                        <AnimatePresence mode="wait">
                            {(!isCollapsed || isHovered || isMobile) ? (
                                <motion.p 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-[10px] font-black text-text-muted/60 uppercase tracking-widest px-3 mb-1.5 whitespace-nowrap overflow-hidden"
                                >
                                    {group}
                                </motion.p>
                            ) : (
                                <motion.div 
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    className="h-px bg-border/50 mx-4 mb-4" 
                                />
                            )}
                        </AnimatePresence>
                        <div className="space-y-0.5">
                            {items.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className="block relative group outline-none"
                                        onClick={() => isMobile && setIsMobileMenuOpen(false)}
                                    >
                                        <div className={clsx(
                                            "relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
                                            isActive
                                                ? "bg-primary text-white font-bold shadow-lg shadow-primary/20"
                                                : "text-text-muted font-medium hover:bg-primary/5 hover:text-primary",
                                            isCollapsed && !isHovered && !isMobile && "justify-center px-0"
                                        )}>
                                            <item.icon className={clsx(
                                                "w-5 h-5 transition-transform duration-300 flex-shrink-0",
                                                isActive ? "scale-110" : "group-hover:scale-110"
                                            )} />
                                            
                                            <AnimatePresence>
                                                {(!isCollapsed || isHovered || isMobile) && (
                                                    <motion.span 
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: -10 }}
                                                        className="text-[15px] whitespace-nowrap"
                                                    >
                                                        {item.label}
                                                    </motion.span>
                                                )}
                                            </AnimatePresence>
                                            
                                            {isCollapsed && !isHovered && !isMobile && (
                                                <div className="absolute left-full ml-4 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-[100] shadow-xl transition-opacity">
                                                    {item.label}
                                                </div>
                                            )}
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="p-4 border-t border-border mt-auto">
                <div className={clsx(
                    "flex items-center gap-3 p-2 rounded-2xl bg-gradient-to-br from-background/50 to-surface border border-border/50 group/profile overflow-hidden relative shadow-sm transition-all duration-300",
                    isCollapsed && !isHovered && !isMobile ? "justify-center" : "p-3.5"
                )}>
                    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/profile:opacity-100 transition-opacity duration-500" />
                    <div className="relative z-10 w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-black text-lg shadow-lg group-hover/profile:scale-105 transition-transform duration-300 flex-shrink-0">
                        {user?.full_name?.charAt(0) || 'U'}
                    </div>
                    
                    <AnimatePresence>
                        {(!isCollapsed || isHovered || isMobile) ? (
                            <motion.div 
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: 'auto' }}
                                exit={{ opacity: 0, width: 0 }}
                                className="relative z-10 flex-1 min-w-0 overflow-hidden"
                            >
                                <p className="text-sm font-black text-text truncate tracking-tight">{user?.full_name}</p>
                                <p className="text-[10px] text-primary font-black uppercase tracking-widest bg-primary/10 dark:bg-primary/20 inline-block px-2 py-0.5 rounded-md mt-0.5 border border-primary/20">{user?.role}</p>
                            </motion.div>
                        ) : null}
                    </AnimatePresence>

                    {(!isCollapsed || isHovered || isMobile) && (
                        <button
                            onClick={logout}
                            className="relative z-10 p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all hover:scale-110 active:scale-90"
                            title="Logout"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300 overflow-hidden text-text">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex flex-col z-20">
                {sidebarContent}
            </aside>

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                            onClick={() => setIsMobileMenuOpen(false)}
                        />
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                            className="fixed inset-y-0 left-0 w-72 z-50 lg:hidden shadow-2xl"
                        >
                            {sidebarContent}
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 z-10">
                <header className="h-20 bg-surface/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-6 sm:px-10 z-20 sticky top-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => isMobile ? setIsMobileMenuOpen(true) : setIsCollapsed(!isCollapsed)}
                            className="p-2.5 text-text-muted hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <h2 className="text-xl font-black text-text tracking-tight hidden sm:block">
                            Welcome back, <span className="text-primary">{user?.full_name?.split(' ')[0]}</span>
                        </h2>
                    </div>
                    
                    <div className="flex items-center gap-3 sm:gap-6">
                        <ThemeToggle />
                        <div className="h-8 w-px bg-border hidden sm:block" />
                        <Link to="/profile" className="flex items-center gap-3 group">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-black text-text group-hover:text-primary transition-colors">{user?.full_name}</p>
                                <p className="text-[10px] font-black text-primary uppercase tracking-widest">{user?.role}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-black shadow-lg group-hover:scale-105 transition-transform">
                                {user?.full_name?.charAt(0)}
                            </div>
                        </Link>
                    </div>
                </header>

                <main className="flex-1 overflow-auto p-6 sm:p-10 lg:p-12 custom-scrollbar relative bg-background/50">
                    <div className="max-w-7xl mx-auto h-full">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={location.pathname}
                                initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                                transition={{ duration: 0.3 }}
                                className="h-full"
                            >
                                <Outlet />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </main>
            </div>
        </div>
    );
};
