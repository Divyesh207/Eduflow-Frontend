import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { Lock, User, GraduationCap, School, ShieldCheck, ArrowLeft, Mail, AlertCircle, CheckCircle2, ChevronRight, Eye, EyeOff, KeyRound, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';

type RoleTab = 'STUDENT' | 'TEACHER' | 'ADMIN';
type AdminView = 'login' | 'forgot' | 'register';

const RoleSelector = ({ activeTab, setActiveTab }: { activeTab: RoleTab, setActiveTab: (tab: RoleTab) => void }) => {
    const tabs = [
        { id: 'STUDENT', label: 'Student', icon: <GraduationCap className="w-5 h-5 mb-1" /> },
        { id: 'TEACHER', label: 'Teacher', icon: <User className="w-5 h-5 mb-1" /> },
        { id: 'ADMIN', label: 'Admin', icon: <ShieldCheck className="w-5 h-5 mb-1" /> },
    ];

    return (
        <div className="flex gap-2 mb-8">
            {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id as RoleTab)}
                        className={clsx(
                            'flex-1 flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all relative overflow-hidden',
                            isActive
                                ? 'border-primary bg-primary/5 text-primary'
                                : 'border-border hover:border-primary/50 text-text-muted hover:bg-surface-hover/50'
                        )}
                    >
                        {isActive && (
                            <motion.div
                                layoutId="active-tab-indicator"
                                className="absolute inset-0 bg-primary/10 dark:bg-primary/20"
                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                            />
                        )}
                        <div className="relative z-10 flex flex-col items-center">
                            {tab.icon}
                            <span className="text-sm font-bold tracking-tight">{tab.label}</span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
};

// Reusable password input with eye toggle
const PasswordInput = ({
    value,
    onChange,
    placeholder = '••••••••',
    id,
    required = true,
    className = ''
}: {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    id?: string;
    required?: boolean;
    className?: string;
}) => {
    const [show, setShow] = useState(false);
    return (
        <div className={`relative group ${className}`}>
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
            </div>
            <input
                id={id}
                type={show ? 'text' : 'password'}
                required={required}
                value={value}
                onChange={onChange}
                className="block w-full pl-11 pr-12 py-3.5 bg-background/50 border border-border rounded-2xl text-text placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 font-medium outline-none"
                placeholder={placeholder}
            />
            <button
                type="button"
                onClick={() => setShow(s => !s)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-primary transition-colors"
                tabIndex={-1}
                aria-label={show ? 'Hide password' : 'Show password'}
            >
                {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
        </div>
    );
};

const Login: React.FC = () => {
    const [activeTab, setActiveTab] = useState<RoleTab>('STUDENT');
    const [adminView, setAdminView] = useState<AdminView>('login');

    // Login State
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    // Admin Register State
    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPass, setRegPass] = useState('');
    const [redeemCode, setRedeemCode] = useState('');
    const [regError, setRegError] = useState('');
    const [regSuccess, setRegSuccess] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);

    // Admin Forgot Password State
    const [fpEmail, setFpEmail] = useState('');
    const [fpCode, setFpCode] = useState('');
    const [fpNewPass, setFpNewPass] = useState('');
    const [fpError, setFpError] = useState('');
    const [fpSuccess, setFpSuccess] = useState('');
    const [fpStep, setFpStep] = useState<1 | 2>(1);
    const [isFpLoading, setIsFpLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');
        setIsLoggingIn(true);

        const params = new URLSearchParams();
        params.append('username', username);
        params.append('password', password);

        try {
            const response = await api.post('/auth/login', params, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            const userRole = response.data.role;
            if (userRole !== activeTab) {
                setLoginError(`Invalid role. You are trying to login as ${activeTab} but your account is ${userRole}.`);
                setIsLoggingIn(false);
                return;
            }

            login(response.data);

            if (userRole === 'ADMIN') navigate('/admin/dashboard');
            else if (userRole === 'TEACHER') navigate('/teacher/dashboard');
            else if (userRole === 'STUDENT') navigate('/student/dashboard');
            else navigate('/dashboard');

        } catch (err: any) {
            setLoginError(err.response?.data?.detail || 'Login failed. Please check credentials.');
            setIsLoggingIn(false);
        }
    };

    const handleAdminRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setRegError('');
        setRegSuccess('');
        setIsRegistering(true);

        try {
            await api.post('/auth/register/admin', {
                full_name: regName,
                email: regEmail,
                password: regPass,
                redeem_code: redeemCode
            });
            setRegSuccess('Admin registered successfully! You can now login.');
            setTimeout(() => {
                setAdminView('login');
                setUsername(regEmail);
                setRegSuccess('');
            }, 2000);
        } catch (err: any) {
            setRegError(err.response?.data?.detail || 'Registration failed.');
            setIsRegistering(false);
        }
    };

    // Admin forgot password: verify code then allow reset
    const handleForgotStep1 = async (e: React.FormEvent) => {
        e.preventDefault();
        setFpError('');
        setIsFpLoading(true);
        // Validate the redeem code via a lightweight API call
        try {
            await api.post('/auth/verify-redeem-code', { email: fpEmail, redeem_code: fpCode });
            setFpStep(2);
        } catch (err: any) {
            setFpError(err.response?.data?.detail || 'Invalid email or redeem code.');
        } finally {
            setIsFpLoading(false);
        }
    };

    const handleForgotStep2 = async (e: React.FormEvent) => {
        e.preventDefault();
        setFpError('');
        setIsFpLoading(true);
        try {
            await api.post('/auth/reset-password', { email: fpEmail, redeem_code: fpCode, new_password: fpNewPass });
            setFpSuccess('Password reset successfully! You can now sign in.');
            setTimeout(() => {
                setAdminView('login');
                setFpEmail(''); setFpCode(''); setFpNewPass(''); setFpStep(1); setFpSuccess('');
            }, 2500);
        } catch (err: any) {
            setFpError(err.response?.data?.detail || 'Password reset failed. Please try again.');
        } finally {
            setIsFpLoading(false);
        }
    };

    const handleTabChange = (tab: RoleTab) => {
        setActiveTab(tab);
        setAdminView('login');
        setLoginError('');
    };

    const inputBase = "block w-full pl-11 pr-4 py-3.5 bg-background/50 border border-border rounded-2xl text-text placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 font-medium outline-none";

    return (
        <div className="flex min-h-screen bg-surface transition-colors duration-300">
            {/* Left Side - Brand & Presentation */}
            <div className="hidden lg:flex w-[45%] relative overflow-hidden bg-primary items-center justify-center p-12">
                {/* Decorative Elements */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
                    <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-white/10 blur-[80px]" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-secondary/20 blur-[100px]" />
                </div>

                <div className="relative z-10 w-full max-w-lg text-white">
                    <Link to="/" className="inline-flex items-center gap-3 mb-16 hover:opacity-80 transition-opacity">
                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                            <School className="w-8 h-8 text-white" />
                        </div>
                        <span className="text-3xl font-black tracking-tight drop-shadow-md">EduFlow.</span>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <h1 className="text-5xl font-black mb-6 leading-[1.1] drop-shadow-lg">
                            Elevate your <br className="hidden border" /> educational experience.
                        </h1>
                        <p className="text-xl text-white/80 leading-relaxed font-medium max-w-md drop-shadow-md mb-12">
                            The comprehensive platform for administrators, teachers, and students to collaborate in harmony.
                        </p>

                        <div className="space-y-6">
                            {[
                                "Streamlined assignment workflows",
                                "Real-time communication channels",
                                "Powerful performance analytics"
                            ].map((feature, idx) => (
                                <div key={idx} className="flex items-center gap-4 text-white/90">
                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm border border-white/10">
                                        <CheckCircle2 className="w-5 h-5" />
                                    </div>
                                    <span className="font-medium">{feature}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-950 relative overflow-y-auto">
                <div className="absolute top-6 right-6 z-20 flex items-center gap-4">
                    <Link to="/" className="text-gray-500 hover:text-text dark:text-gray-400 dark:hover:text-white font-medium text-sm transition-colors flex items-center gap-1.5 backdrop-blur-md px-3 py-1.5 rounded-full bg-white/50 dark:bg-gray-900/50 border border-border">
                        <ArrowLeft className="w-4 h-4" /> Back to Home
                    </Link>
                    <ThemeToggle />
                </div>

                <div className="flex-1 flex items-center justify-center p-6 sm:p-12 lg:p-16 relative">
                    {/* Decorative blobs for mobile mainly */}
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 dark:bg-primary/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 lg:hidden" />
                    <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/5 dark:bg-secondary/5 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2 lg:hidden" />

                    <div className="w-full max-w-md relative z-10">
                        {/* Mobile Header */}
                        <div className="lg:hidden flex items-center gap-3 justify-center mb-10">
                            <div className="p-2.5 bg-gradient-to-br from-primary to-secondary rounded-xl text-white shadow-lg">
                                <School className="w-6 h-6" />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-text">EduFlow.</span>
                        </div>

                        <AnimatePresence mode="wait">
                            {/* ── LOGIN FORM ── */}
                            {adminView === 'login' && (
                                <motion.div
                                    key="login-form"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="text-center mb-8 pb-4">
                                        <h2 className="text-3xl font-black text-text tracking-tight mb-2">Welcome Back</h2>
                                        <p className="text-text-muted font-medium text-lg">Sign in to your account</p>
                                    </div>

                                    <RoleSelector activeTab={activeTab} setActiveTab={handleTabChange} />

                                    <div className="bg-surface border border-border p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] relative">

                                        <form className="space-y-6" onSubmit={handleLogin}>
                                            <AnimatePresence>
                                                {loginError && (
                                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-medium flex items-start gap-3">
                                                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                                            {loginError}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            <div className="space-y-5">
                                                <div>
                                                    <label className="block text-sm font-bold text-text-muted mb-1.5 ml-1">
                                                        {activeTab === 'ADMIN' ? 'Admin Email' : 'User ID'}
                                                    </label>
                                                    <div className="relative group">
                                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                            <User className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={username}
                                                            onChange={(e) => setUsername(e.target.value)}
                                                            className={inputBase}
                                                            placeholder={activeTab === 'ADMIN' ? 'admin@eduflow.com' : 'Enter User ID'}
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="flex justify-between items-center mb-1.5 px-1">
                                                        <label className="block text-sm font-bold text-text-muted">Password</label>
                                                        {/* Only show Forgot? for ADMIN */}
                                                        {activeTab === 'ADMIN' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setAdminView('forgot')}
                                                                className="text-sm font-bold text-primary hover:text-primary-dark transition-colors"
                                                            >
                                                                Forgot?
                                                            </button>
                                                        )}
                                                    </div>
                                                    <PasswordInput
                                                        value={password}
                                                        onChange={(e) => setPassword(e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isLoggingIn}
                                                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-2xl shadow-lg shadow-primary/20 text-base font-bold text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 transition-all hover:-translate-y-0.5"
                                            >
                                                {isLoggingIn ? "Signing In..." : "Sign In"}
                                            </button>
                                        </form>

                                        {activeTab === 'ADMIN' && (
                                            <div className="mt-8 pt-6 border-t border-border text-center">
                                                <p className="text-sm text-text-muted mb-3 font-medium">New institution?</p>
                                                <button
                                                    type="button"
                                                    onClick={() => setAdminView('register')}
                                                    className="inline-flex items-center gap-2 text-sm text-text hover:text-primary dark:hover:text-primary font-bold border border-border hover:border-primary/50 bg-background px-6 py-2.5 rounded-xl transition-all"
                                                >
                                                    Register Organization <ChevronRight className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {/* ── ADMIN FORGOT PASSWORD ── */}
                            {adminView === 'forgot' && (
                                <motion.div
                                    key="forgot-form"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="mb-6 space-y-1">
                                        <button
                                            onClick={() => { setAdminView('login'); setFpStep(1); setFpError(''); setFpSuccess(''); }}
                                            className="text-sm font-bold text-gray-500 hover:text-text dark:hover:text-white flex items-center gap-1 mb-4 transition-colors"
                                        >
                                            <ArrowLeft className="w-4 h-4" /> Back to Login
                                        </button>
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-primary/10 rounded-xl">
                                                <KeyRound className="w-6 h-6 text-primary" />
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-text tracking-tight">Reset Password</h2>
                                                <p className="text-text-muted text-sm font-medium">Admin account recovery</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-surface border border-border p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]">
                                        {/* Step indicator */}
                                        <div className="flex items-center gap-2 mb-6">
                                            <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${fpStep >= 1 ? 'bg-primary text-white' : 'bg-border text-text-muted'}`}>1</div>
                                            <div className={`flex-1 h-0.5 rounded-full ${fpStep >= 2 ? 'bg-primary' : 'bg-border'}`} />
                                            <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${fpStep >= 2 ? 'bg-primary text-white' : 'bg-border text-text-muted'}`}>2</div>
                                        </div>

                                        <AnimatePresence>
                                            {fpError && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-5">
                                                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-medium flex items-start gap-3">
                                                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                                        {fpError}
                                                    </div>
                                                </motion.div>
                                            )}
                                            {fpSuccess && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-5">
                                                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 p-4 rounded-2xl text-sm font-medium flex items-start gap-3">
                                                        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                                                        {fpSuccess}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        {fpStep === 1 ? (
                                            <form className="space-y-5" onSubmit={handleForgotStep1}>
                                                <p className="text-sm text-text-muted font-medium mb-4">Enter your admin email and your organization's redeem code to verify your identity.</p>
                                                <div>
                                                    <label className="block text-sm font-bold text-text-muted mb-1.5 ml-1">Admin Email</label>
                                                    <div className="relative group">
                                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                            <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                        </div>
                                                        <input
                                                            type="email"
                                                            required
                                                            value={fpEmail}
                                                            onChange={(e) => setFpEmail(e.target.value)}
                                                            className={inputBase}
                                                            placeholder="admin@example.com"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-text-muted mb-1.5 ml-1">Redeem Code</label>
                                                    <div className="relative group">
                                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                            <ShieldCheck className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={fpCode}
                                                            onChange={(e) => setFpCode(e.target.value)}
                                                            className={`${inputBase} tracking-widest uppercase`}
                                                            placeholder="ENTER CODE"
                                                        />
                                                    </div>
                                                </div>
                                                <button
                                                    type="submit"
                                                    disabled={isFpLoading}
                                                    className="w-full flex justify-center py-4 px-4 rounded-2xl shadow-lg shadow-primary/20 text-base font-bold text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary disabled:opacity-70 transition-all hover:-translate-y-0.5"
                                                >
                                                    {isFpLoading ? 'Verifying...' : 'Verify Identity'}
                                                </button>
                                            </form>
                                        ) : (
                                            <form className="space-y-5" onSubmit={handleForgotStep2}>
                                                <p className="text-sm text-text-muted font-medium mb-4">Identity verified! Set your new password below.</p>
                                                <div>
                                                    <label className="block text-sm font-bold text-text-muted mb-1.5 ml-1">New Password</label>
                                                    <PasswordInput
                                                        value={fpNewPass}
                                                        onChange={(e) => setFpNewPass(e.target.value)}
                                                        placeholder="Choose a strong password"
                                                    />
                                                </div>
                                                <div className="flex gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => { setFpStep(1); setFpError(''); }}
                                                        className="flex-1 py-4 rounded-2xl border border-border text-text font-bold hover:bg-surface-hover transition-all flex items-center justify-center gap-2"
                                                    >
                                                        <RefreshCw className="w-4 h-4" /> Back
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        disabled={isFpLoading}
                                                        className="flex-2 flex-1 flex justify-center py-4 px-4 rounded-2xl shadow-lg shadow-primary/20 text-base font-bold text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary disabled:opacity-70 transition-all hover:-translate-y-0.5"
                                                    >
                                                        {isFpLoading ? 'Resetting...' : 'Reset Password'}
                                                    </button>
                                                </div>
                                            </form>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {/* ── ADMIN REGISTER ── */}
                            {adminView === 'register' && (
                                <motion.div
                                    key="register-form"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="mb-6 space-y-1">
                                        <button
                                            onClick={() => setAdminView('login')}
                                            className="text-sm font-bold text-gray-500 hover:text-text dark:hover:text-white flex items-center gap-1 mb-4 transition-colors"
                                        >
                                            <ArrowLeft className="w-4 h-4" /> Back to Login
                                        </button>
                                        <h2 className="text-3xl font-black text-text tracking-tight">Create Organization</h2>
                                        <p className="text-text-muted font-medium">Set up a new isolated admin environment.</p>
                                    </div>

                                    <div className="bg-surface border border-border p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]">

                                        <AnimatePresence>
                                            {regError && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
                                                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-medium flex items-start gap-3">
                                                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                                        {regError}
                                                    </div>
                                                </motion.div>
                                            )}
                                            {regSuccess && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
                                                    <div className="bg-success/10 border border-success/20 text-success p-4 rounded-2xl text-sm font-medium flex items-start gap-3">
                                                        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                                                        {regSuccess}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        <form className="space-y-5" onSubmit={handleAdminRegister}>
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-bold text-text-muted mb-1.5 ml-1">Organization Name</label>
                                                    <div className="relative group">
                                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                            <School className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={regName}
                                                            onChange={e => setRegName(e.target.value)}
                                                            className={inputBase}
                                                            placeholder="Example University"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-text-muted mb-1.5 ml-1">Admin Email</label>
                                                    <div className="relative group">
                                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                            <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                        </div>
                                                        <input
                                                            type="email"
                                                            required
                                                            value={regEmail}
                                                            onChange={e => setRegEmail(e.target.value)}
                                                            className={inputBase}
                                                            placeholder="admin@example.com"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-text-muted mb-1.5 ml-1">Secure Password</label>
                                                    <PasswordInput
                                                        value={regPass}
                                                        onChange={e => setRegPass(e.target.value)}
                                                        placeholder="Create a strong password"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-text-muted mb-1.5 ml-1">Redeem Code</label>
                                                    <div className="relative group">
                                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                            <ShieldCheck className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={redeemCode}
                                                            onChange={e => setRedeemCode(e.target.value)}
                                                            className={`${inputBase} tracking-widest uppercase`}
                                                            placeholder="ENTER CODE"
                                                        />
                                                    </div>
                                                    <p className="text-xs text-text-muted mt-2 ml-1 font-medium">Provided by the system administrator for new tenants.</p>
                                                </div>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isRegistering}
                                                className="w-full flex justify-center py-4 px-4 mt-6 border border-transparent rounded-2xl shadow-lg shadow-primary/20 text-base font-bold text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 transition-all hover:-translate-y-0.5"
                                            >
                                                {isRegistering ? "Creating Organization..." : "Create Organization"}
                                            </button>
                                        </form>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Footer Text */}
                        <p className="text-center text-gray-500 dark:text-gray-500 text-sm mt-12 font-medium">
                            By continuing, you agree to EduFlow's <br className="sm:hidden" />
                            <a href="#" className="text-text hover:text-primary dark:hover:text-primary transition-colors underline underline-offset-4 mx-1">Terms of Service</a>
                            and
                            <a href="#" className="text-text hover:text-primary dark:hover:text-primary transition-colors underline underline-offset-4 mx-1">Privacy Policy</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
