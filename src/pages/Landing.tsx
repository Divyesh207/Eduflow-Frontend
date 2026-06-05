import React from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BookOpen, Users, BrainCircuit, ShieldCheck, ArrowRight, Sparkles, CheckCircle2, ChevronRight, MessageSquare, TrendingUp, Zap, ChevronUp } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import GlassCard from '../components/GlassCard';
import LandingBackground from '../components/LandingBackground';

/* --- Custom Components for Enhancements --- */
const StatStrip = ({ stats, align = 'left' }: { stats: { icon: React.ReactNode, label: string }[], align?: 'left' | 'right' }) => (
    <div className={`flex flex-wrap items-center gap-4 mt-6 opacity-60 group-hover:opacity-100 transition-all duration-500 ${align === 'right' ? 'justify-end' : 'justify-start'}`}>
        {stats.map((stat, i) => (
            <div key={i} className="flex items-center gap-2 text-[10px] md:text-xs font-black uppercase tracking-widest text-text-muted">
                <span className="text-secondary/80">{stat.icon}</span>
                <span>{stat.label}</span>
                {i < stats.length - 1 && <div className="w-1 h-1 rounded-full bg-border/40 mx-1" />}
            </div>
        ))}
    </div>
);

const FeatureBadge = ({ text, color = 'primary' }: { text: string, color?: 'primary' | 'secondary' | 'accent' | 'warning' }) => (
    <motion.div 
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-${color}/10 border border-${color}/20 text-${color} text-[10px] font-black uppercase tracking-[0.2em] mb-4 shadow-[0_0_20px_rgba(var(--glow-rgb),0.1)]`}
        style={{ '--glow-rgb': color === 'primary' ? '79, 70, 229' : color === 'secondary' ? '147, 51, 234' : '236, 72, 153' } as any}
    >
        <div className={`w-1.5 h-1.5 rounded-full bg-${color} animate-pulse`} />
        {text}
    </motion.div>
);

const CountUp = ({ to, prefix = "", suffix = "", delay = 0 }: { to: number, prefix?: string, suffix?: string, delay?: number }) => {
    const [count, setCount] = React.useState(0);
    const [hasAnimated, setHasAnimated] = React.useState(false);

    const onEnter = () => {
        if (hasAnimated) return;
        setHasAnimated(true);
        setTimeout(() => {
            let start = 0;
            const duration = 2000;
            const steps = 60;
            const increment = to / steps;
            const stepTime = duration / steps;
            
            const timer = setInterval(() => {
                start += increment;
                if (start >= to) {
                    setCount(to);
                    clearInterval(timer);
                } else {
                    setCount(Math.floor(start));
                }
            }, stepTime);
        }, delay);
    };

    return (
        <motion.span onViewportEnter={onEnter} viewport={{ once: true }}>
            {prefix}{count}{suffix}
        </motion.span>
    );
};

const ProgressBar = ({ progress, color = 'primary' }: { progress: number, color?: string }) => (
    <div className="w-full h-1.5 bg-text/5 rounded-full overflow-hidden">
        <motion.div 
            initial={{ width: 0 }}
            whileInView={{ width: `${progress}%` }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
            className={`h-full bg-gradient-to-r from-${color} to-${color}/60`}
        />
    </div>
);

const Sparkline = ({ color = 'primary' }: { color?: string }) => (
    <div className="flex items-end gap-1 h-4">
        {[40, 70, 45, 90, 65, 85, 55, 100].map((h, i) => (
            <motion.div
                key={i}
                initial={{ height: 0 }}
                whileInView={{ height: `${h}%` }}
                transition={{ delay: i * 0.05, duration: 0.8 }}
                className={`w-1 bg-${color} rounded-t-[1px] opacity-40 group-hover:opacity-100 transition-opacity`}
            />
        ))}
    </div>
);



const HolographicTeacher = () => {
    const [isHovered, setIsHovered] = React.useState(false);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springX = useSpring(mouseX, { stiffness: 150, damping: 25 });
    const springY = useSpring(mouseY, { stiffness: 150, damping: 25 });
    const rotX = useSpring(useTransform(mouseY, [-300, 300], [6, -6]), { stiffness: 80, damping: 20 });
    const rotY = useSpring(useTransform(mouseX, [-300, 300], [-6, 6]), { stiffness: 80, damping: 20 });

    const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left - rect.width / 2);
        mouseY.set(e.clientY - rect.top - rect.height / 2);
    };
    const resetMouse = () => { mouseX.set(0); mouseY.set(0); };

    return (
        <motion.div
            onMouseMove={handleMouse}
            onMouseLeave={() => { resetMouse(); setIsHovered(false); }}
            onMouseEnter={() => setIsHovered(true)}
            style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', perspective: 1200 }}
            className="relative w-full h-[540px] flex items-center justify-center select-none"
        >
            {/* Ambient background glow — soft radial blend, no boxed edges */}
            <motion.div
                animate={{ opacity: isHovered ? 1 : 0.4, scale: isHovered ? 1.1 : 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="absolute w-[140%] h-[140%] top-[-20%] left-[-20%] bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_0%,rgba(139,92,246,0.05)_30%,transparent_60%)] blur-2xl pointer-events-none"
            />

            {/* Outer radar rings */}
            {[1, 0.6, 0.35].map((s, i) => (
                <motion.div
                    key={i}
                    animate={{ scale: [s, s + 0.08, s], opacity: [0.12, 0.04, 0.12] }}
                    transition={{ duration: 4 + i * 1.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 }}
                    className="absolute rounded-full border border-primary/40 pointer-events-none"
                    style={{ width: `${s * 420}px`, height: `${s * 420}px` }}
                />
            ))}

            {/* Dynamic Mouse Tracking Flashlight Glow */}
            <motion.div
                style={{ x: springX, y: springY }}
                animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.6 }}
                transition={{ opacity: { duration: 0.4 }, scale: { duration: 0.4 } }}
                className="absolute top-1/2 left-1/2 -mt-[140px] -ml-[140px] w-[280px] h-[280px] rounded-full bg-primary/30 blur-[70px] pointer-events-none z-0"
            />


            {/* Holographic figure */}
            <motion.div
                animate={{ 
                    y: [0, -8, 0],
                    scale: isHovered ? 1.03 : 1
                }}
                transition={{ 
                    y: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
                    scale: { duration: 0.3, ease: "easeOut" }
                }}
                className="relative z-10 flex flex-col items-center"
            >
                {/* Permanent Core Glow directly behind the teacher */}
                <motion.div 
                    animate={{ 
                        opacity: isHovered ? 1 : 0.6, 
                        scale: isHovered ? 1.3 : [0.95, 1.05, 0.95] 
                    }}
                    transition={{ 
                        opacity: { duration: 0.4 }, 
                        scale: isHovered ? { duration: 0.3, ease: 'easeOut' } : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
                    }}
                    className="absolute top-[10%] left-[10%] w-[80%] h-[80%] rounded-full bg-primary/50 blur-[50px] pointer-events-none" 
                />

                {/* SVG teacher silhouette — pulsing idle glow, intense aura on hover */}
                <motion.svg
                    width="160" height="260" viewBox="0 0 160 260" fill="none"
                    className="relative z-10"
                    animate={{
                        filter: isHovered
                            ? 'drop-shadow(0 0 80px rgba(99,102,241,1)) drop-shadow(0 0 40px rgba(139,92,246,0.9)) drop-shadow(0 0 10px rgba(255,255,255,0.4))'
                            : ['drop-shadow(0 0 40px rgba(99,102,241,0.8))', 'drop-shadow(0 0 50px rgba(139,92,246,0.9))', 'drop-shadow(0 0 40px rgba(99,102,241,0.8))']
                    }}
                    transition={{ 
                        filter: isHovered ? { duration: 0.3 } : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
                    }}
                >
                    {/* Head */}
                    <circle cx="80" cy="38" r="26" fill="url(#headGrad)" opacity="1" />
                    {/* Neck */}
                    <rect x="72" y="62" width="16" height="14" rx="4" fill="url(#bodyGrad)" opacity="0.95" />
                    {/* Torso */}
                    <path d="M30 78 Q80 70 130 78 L122 158 Q80 165 38 158 Z" fill="url(#bodyGrad)" opacity="0.95" />
                    {/* Left arm — pointing */}
                    <motion.path
                        d="M38 90 Q10 100 -5 85"
                        animate={{ d: ['M38 90 Q10 100 -5 85', 'M38 90 Q10 105 -5 95', 'M38 90 Q10 100 -5 85'] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        stroke="url(#armGrad)" strokeWidth="14" strokeLinecap="round" fill="none" opacity="1"
                    />
                    {/* Right arm — relaxed */}
                    <motion.path
                        d="M122 90 Q152 108 162 130"
                        animate={{ d: ['M122 90 Q152 108 162 130', 'M122 90 Q155 118 165 140', 'M122 90 Q152 108 162 130'] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                        stroke="url(#armGrad)" strokeWidth="14" strokeLinecap="round" fill="none" opacity="1"
                    />
                    {/* Legs */}
                    <path d="M55 158 L45 240 Q57 245 62 240 L72 175Z" fill="url(#bodyGrad)" opacity="0.9" />
                    <path d="M105 158 L115 240 Q103 245 98 240 L88 175Z" fill="url(#bodyGrad)" opacity="0.9" />
                    <defs>
                        {/* Brighter gradients for a glowing, luminous look */}
                        <linearGradient id="headGrad" x1="54" y1="12" x2="106" y2="64" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#e0e7ff" /> {/* Brighter core (indigo-100) */}
                            <stop offset="1" stopColor="#818cf8" />
                        </linearGradient>
                        <linearGradient id="bodyGrad" x1="30" y1="70" x2="130" y2="240" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#c7d2fe" /> {/* Lighter top (indigo-200) */}
                            <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.9" />
                        </linearGradient>
                        <linearGradient id="armGrad" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
                            <stop stopColor="#c7d2fe" />
                            <stop offset="1" stopColor="#a78bfa" />
                        </linearGradient>
                    </defs>
                </motion.svg>

                {/* Scanline flicker overlay with soft edge mask to avoid hard box */}
                <div className="absolute inset-[-20px] pointer-events-none opacity-50 mix-blend-screen" style={{ maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 70%)' }}>
                    <div className="w-full h-full" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.15) 2px, rgba(255,255,255,0.15) 4px)', animation: 'hologramScan 3s linear infinite' }} />
                </div>

                {/* Glow foot base — expands on hover */}
                <motion.div
                    animate={{
                        opacity: isHovered ? [0.7, 1, 0.7] : [0.4, 0.7, 0.4],
                        scaleX: isHovered ? [1.2, 1.4, 1.2] : [1, 1.1, 1],
                        boxShadow: isHovered ? '0 0 30px 10px rgba(99,102,241,0.4)' : 'none'
                    }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="w-36 h-3 rounded-full bg-primary/50 blur-md mt-1"
                />
            </motion.div>



            {/* Floating Panel 1 — Lesson board top-left */}
            <motion.div
                animate={{ y: [0, -6, 0], opacity: [0.85, 1, 0.85] }}
                whileHover={{ scale: 1.08, filter: 'drop-shadow(0 0 15px rgba(99,102,241,0.5))', transition: { duration: 0.25 } }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ translateZ: 30 }}
                className="absolute top-8 left-0 w-44 p-3 cursor-pointer"
            >
                <div className="text-[9px] font-black text-primary uppercase tracking-widest mb-2 drop-shadow-md">Lesson Plan</div>
                <div className="space-y-2">
                    {['Calculus — Ch. 7', 'Physics — Waves', 'CS Theory'].map((l, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor] ${i === 0 ? 'bg-primary text-primary' : 'bg-white/40 text-white/40'}`} />
                            <span className={`text-[10px] font-bold drop-shadow-md ${i === 0 ? 'text-primary' : 'text-text-muted/80'}`}>{l}</span>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Floating Panel 2 — Progress chart top-right */}
            <motion.div
                animate={{ y: [0, -10, 0], opacity: [0.8, 1, 0.8] }}
                whileHover={{ scale: 1.08, filter: 'drop-shadow(0 0 15px rgba(139,92,246,0.5))', transition: { duration: 0.25 } }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                style={{ translateZ: 40 }}
                className="absolute top-4 right-0 w-36 p-3 cursor-pointer"
            >
                <div className="text-[9px] font-black text-secondary uppercase tracking-widest mb-2 drop-shadow-md">Class Progress</div>
                <div className="flex items-end gap-1.5 h-10">
                    {[55, 80, 60, 95, 70, 85].map((h, i) => (
                        <motion.div
                            key={i}
                            initial={{ height: 0 }}
                            animate={{ height: `${h}%` }}
                            transition={{ delay: 0.3 + i * 0.1, duration: 0.8 }}
                            className="flex-1 bg-gradient-to-t from-secondary to-primary/80 rounded-[2px] opacity-90 shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                        />
                    ))}
                </div>
            </motion.div>

            {/* Floating Panel 3 — Equation board */}
            <motion.div
                animate={{ y: [0, 7, 0], opacity: [0.75, 0.95, 0.75] }}
                whileHover={{ scale: 1.08, filter: 'drop-shadow(0 0 15px rgba(99,102,241,0.5))', transition: { duration: 0.25 } }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                style={{ translateZ: 25 }}
                className="absolute bottom-24 left-2 w-44 p-3 cursor-pointer"
            >
                <div className="text-[9px] font-black text-primary/80 uppercase tracking-widest mb-2 drop-shadow-md">Equation</div>
                <div className="font-mono text-base text-primary font-black tracking-tight drop-shadow-[0_0_8px_rgba(99,102,241,0.4)]">∫f(x)dx = F(b)−F(a)</div>
                <div className="text-[9px] text-text-muted font-bold mt-1 drop-shadow-md">Fundamental Theorem</div>
            </motion.div>

            {/* Floating Panel 4 — Student icons bottom-right */}
            <motion.div
                animate={{ y: [0, -5, 0], opacity: [0.8, 1, 0.8] }}
                whileHover={{ scale: 1.08, filter: 'drop-shadow(0 0 15px rgba(99,102,241,0.5))', transition: { duration: 0.25 } }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
                style={{ translateZ: 20 }}
                className="absolute bottom-20 right-2 p-3 cursor-pointer"
            >
                <div className="text-[9px] font-black text-text-muted uppercase tracking-widest mb-2 drop-shadow-md">Attending</div>
                <div className="flex -space-x-2">
                    {['🧑‍🎓', '👩‍🎓', '🧑‍🎓', '👨‍🎓'].map((e, i) => (
                        <div key={i} className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-[12px] shadow-[0_0_12px_rgba(99,102,241,0.2)] backdrop-blur-sm">{e}</div>
                    ))}
                    <div className="w-8 h-8 rounded-full bg-primary/30 flex items-center justify-center text-[9px] font-black text-primary shadow-[0_0_12px_rgba(99,102,241,0.3)] backdrop-blur-sm">+10</div>
                </div>
            </motion.div>

            {/* Live indicator */}
            <motion.div
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[220%] flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/80 border border-primary/30 backdrop-blur-md shadow-lg"
            >
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                <span className="text-[9px] font-black text-primary uppercase tracking-widest">Live Session Active</span>
            </motion.div>
        </motion.div>
    );
};

const TeacherFlowCard = () => {
    const [step, setStep] = React.useState(0);
    React.useEffect(() => {
        const t = setInterval(() => setStep(s => (s + 1) % 3), 3200);
        return () => clearInterval(t);
    }, []);

    const STEPS = [
        {
            label: '01 — Teaching',
            badge: '🎓 Live Lesson',
            color: 'secondary',
            content: (
                <div className="flex flex-col items-center gap-5">
                    <div className="relative">
                        <motion.div
                            animate={{ boxShadow: ['0 0 0px rgba(99,102,241,0.1)', '0 0 32px rgba(99,102,241,0.4)', '0 0 0px rgba(99,102,241,0.1)'] }}
                            transition={{ duration: 2.5, repeat: Infinity }}
                            className="w-20 h-20 rounded-full bg-secondary/20 border-2 border-secondary/40 flex items-center justify-center text-4xl select-none"
                        >👨‍🏫</motion.div>
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-secondary border-2 border-surface flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                        </div>
                    </div>
                    <div className="w-full p-4 rounded-2xl bg-surface border border-secondary/20 space-y-2">
                        <div className="h-2 w-3/4 bg-secondary/30 rounded-full" />
                        <div className="h-2 w-1/2 bg-secondary/20 rounded-full" />
                        <div className="h-2 w-2/3 bg-secondary/10 rounded-full" />
                        <div className="flex items-center gap-2 mt-3">
                            <div className="w-5 h-5 rounded-md bg-secondary/20 flex items-center justify-center text-secondary">
                                <TrendingUp className="w-3 h-3" />
                            </div>
                            <span className="text-[10px] font-black text-secondary uppercase tracking-widest">Discrete Mathematics</span>
                        </div>
                    </div>
                    <div className="text-[9px] font-bold text-text-muted uppercase tracking-widest opacity-60">14 students attending live</div>
                </div>
            ),
        },
        {
            label: '02 — Drafting Task',
            badge: '✏️ Composing',
            color: 'primary',
            content: (
                <div className="flex flex-col gap-4">
                    <div className="p-4 rounded-2xl bg-surface border border-primary/20 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black text-primary uppercase tracking-widest">New Assignment</span>
                            <span className="text-[8px] text-text-muted font-bold">Due: Tomorrow</span>
                        </div>
                        <div className="text-sm font-black text-text">Chapter 7 — Integration</div>
                        <div className="text-[10px] text-text-muted leading-relaxed">Solve problems 1–15 from NCERT Part II. Show full working for each step.</div>
                        <div className="flex gap-2">
                            <div className="px-2 py-1 rounded-full bg-primary/10 text-primary text-[8px] font-black">📎 Attachment</div>
                            <div className="px-2 py-1 rounded-full bg-border/40 text-text-muted text-[8px] font-black">🔒 Original Only</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px]">👨‍🏫</div>
                        <div className="flex gap-1">
                            {[0.1, 0.25, 0.4].map((d, i) => (
                                <motion.div key={i} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, delay: d, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-primary" />
                            ))}
                        </div>
                        <span className="text-[8px] text-text-muted font-bold italic">adding instructions...</span>
                    </div>
                </div>
            ),
        },
        {
            label: '03 — Task Sent!',
            badge: '✅ Delivered',
            color: 'success',
            content: (
                <div className="flex flex-col items-center gap-5">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        className="w-20 h-20 rounded-full bg-success/20 border-2 border-success/40 flex items-center justify-center"
                    >
                        <CheckCircle2 className="w-10 h-10 text-success" />
                    </motion.div>
                    <div className="w-full space-y-2">
                        {['Priya S.', 'Rahul M.', 'Ananya K.'].map((name, i) => (
                            <motion.div
                                key={i}
                                initial={{ x: 40, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: i * 0.15 }}
                                className="flex items-center gap-3 p-3 rounded-xl bg-surface border border-success/20"
                            >
                                <div className="w-7 h-7 rounded-full bg-success/20 flex items-center justify-center text-[10px]">👨‍🎓</div>
                                <div className="flex-1">
                                    <div className="text-[10px] font-black text-text">{name}</div>
                                    <div className="text-[8px] text-success font-bold">Received task ✓</div>
                                </div>
                                <div className="text-[7px] text-text-muted font-bold">Just now</div>
                            </motion.div>
                        ))}
                    </div>
                    <div className="text-[9px] font-bold text-success uppercase tracking-widest">14/14 students notified</div>
                </div>
            ),
        },
    ];

    const current = STEPS[step];

    return (
        <motion.div
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
        >
            <div className="absolute inset-0 bg-secondary/20 blur-[80px] opacity-20 rounded-[3rem]" />
            <GlassCard glow accentColor="secondary" className="p-0 overflow-hidden border-border/50 shadow-2xl bg-surface/40">
                {/* Header */}
                <div className="p-5 border-b border-border/50 flex items-center justify-between bg-secondary/5">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-white shadow-lg shadow-secondary/20">
                            <Users className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black text-secondary uppercase tracking-widest">EduFlow — Educator Portal</span>
                    </div>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={current.badge}
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-${current.color}/20 text-${current.color} text-[8px] font-black uppercase tracking-widest`}
                        >
                            <div className={`w-1.5 h-1.5 rounded-full bg-${current.color} animate-pulse`} />
                            {current.badge}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Step label */}
                <div className="px-6 pt-5 pb-1">
                    <div className="text-[8px] font-black text-text-muted uppercase tracking-[0.3em]">{current.label}</div>
                </div>

                {/* Content */}
                <div className="px-6 pb-6 min-h-[280px] flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                        >
                            {current.content}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Progress dots */}
                <div className="px-6 pb-5 flex items-center gap-2">
                    {STEPS.map((_, i) => (
                        <motion.div
                            key={i}
                            animate={{ width: i === step ? 24 : 8, opacity: i === step ? 1 : 0.3 }}
                            className="h-1.5 rounded-full bg-secondary"
                        />
                    ))}
                </div>
            </GlassCard>
        </motion.div>
    );
};

const MockStatusBar = ({ left, right, color = 'primary' }: { left: React.ReactNode, right: string, color?: string }) => (
    <div className={`h-12 border-t border-border/50 px-8 flex items-center justify-between text-[8px] font-black uppercase bg-surface/80`}>
        <div className={`flex items-center gap-2 italic text-${color}`}>
            <div className={`w-1.5 h-1.5 rounded-full bg-${color} animate-pulse`} />
            {left}
        </div>
        <div className="tracking-[0.2em] text-text-muted">{right}</div>
    </div>
);

const CornerStatus = ({ color = 'primary' }: { color?: string }) => (
    <div className="absolute top-4 right-4 flex items-center gap-2">
        <div className={`w-1 h-1 rounded-full bg-${color}`} />
        <div className={`w-1 h-1 rounded-full bg-${color}/40`} />
        <div className={`w-1 h-1 rounded-full bg-${color}/20`} />
    </div>
);

const SectionDivider = ({ icon: Icon }: { icon: any }) => (
    <div className="flex items-center justify-center gap-8 py-32 opacity-30">
        <div className="h-[1px] w-32 bg-gradient-to-r from-transparent to-border" />
        <div className="p-3 rounded-full border border-border bg-surface shadow-lg">
            <Icon className="w-5 h-5 text-text-muted" />
        </div>
        <div className="h-[1px] w-32 bg-gradient-to-l from-transparent to-border" />
    </div>
);

const SplitText = ({ text, className, delay = 0, type = 'chars' }: { text: string, className?: string, delay?: number, type?: 'chars' | 'words' }) => {
    const items = type === 'chars' ? text.split("") : text.split(" ");
    const container = {
        hidden: { opacity: 0 },
        visible: (i: number = 1) => ({
            opacity: 1,
            transition: { staggerChildren: type === 'chars' ? 0.03 : 0.1, delayChildren: delay * i },
        }),
    };

    const child = {
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
            } as any,
        },
        hidden: {
            opacity: 0,
            y: 20,
            transition: {
                type: "spring",
                damping: 12, stiffness: 100
            } as any,
        },
    };

    return (
        <motion.span
            style={{ display: "inline-block", overflow: "hidden" }}
            variants={container}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className={className}
        >
            {items.map((item, index) => (
                <motion.span
                    variants={child}
                    key={index}
                    style={{ 
                        display: "inline-block", 
                        whiteSpace: item === " " ? "pre" : "normal",
                        marginRight: type === 'words' ? '0.3em' : '0'
                    }}
                >
                    {item}
                </motion.span>
            ))}
        </motion.span>
    );
};


const RoleCard = ({ title, features, align = 'left', delay, color = 'primary' }: { title: string, features: string[], align?: 'left' | 'right', delay: number, color?: 'primary' | 'secondary' | 'accent' }) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useTransform(y, [-100, 100], [10, -10]);
    const rotateY = useTransform(x, [-100, 100], [-10, 10]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        x.set(e.clientX - centerX);
        y.set(e.clientY - centerY);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    const listVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: delay + 0.3
            }
        }
    };

    const listItemVariants = {
        hidden: { opacity: 0, x: align === 'left' ? -20 : 20 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
    };

    const colorClasses = {
        primary: 'from-primary/10 to-transparent border-primary/20 text-primary',
        secondary: 'from-secondary/10 to-transparent border-secondary/20 text-secondary',
        accent: 'from-accent/10 to-transparent border-accent/20 text-accent'
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: align === 'left' ? -100 : 100 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, margin: "-100px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ 
                rotateX, 
                rotateY, 
                transformStyle: "preserve-3d",
                perspective: 1000 
            }}
            className={`flex flex-col group p-10 rounded-[3rem] bg-gradient-to-br border hover:shadow-2xl hover:shadow-${color}/10 transition-all duration-700 ${colorClasses[color]} ${align === 'right' ? 'md:items-end md:text-right' : ''} will-change-transform`}
        >
            <div className={`w-12 h-[1px] bg-${color}/50 mb-6 group-hover:w-24 transition-all duration-500 ${align === 'right' ? 'md:ml-auto' : ''}`} />
            <h3 className="text-5xl font-serif text-text/90 mb-8 tracking-normal leading-tight">{title}</h3>
            <motion.ul 
                variants={listVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false }}
                className="space-y-6"
            >
                {features.map((feature, idx) => (
                    <motion.li 
                        key={idx} 
                        variants={listItemVariants}
                        className={`flex items-center gap-5 text-xl text-text-muted group/item ${align === 'right' ? 'md:flex-row-reverse' : ''} hover:translate-x-2 transition-transform duration-300`}
                    >
                        <div className={`w-10 h-10 rounded-2xl bg-${color}/10 flex items-center justify-center text-${color} group-hover/item:scale-110 group-hover/item:bg-${color} group-hover/item:text-white transition-all duration-300 shadow-lg shadow-${color}/5`}>
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <span className="font-bold group-hover:text-text transition-colors">{feature}</span>
                    </motion.li>
                ))}
            </motion.ul>
        </motion.div>
    );
};

const Landing: React.FC = () => {
    const [isScrolled, setIsScrolled] = React.useState(false);
    const { scrollY } = useScroll();
    React.useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Custom CSS for advanced animations
    const styleTag = (
        <style>{`
            @keyframes hologramScan {
                0% { background-position: 0 0; }
                100% { background-position: 0 -40px; }
            }
            @keyframes gradient-slow {
                0% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
                100% { background-position: 0% 50%; }
            }
            .animate-gradient-slow {
                background-size: 200% 200%;
                animation: gradient-slow 15s ease infinite;
            }
            @keyframes pulse-glow {
                0%, 100% { opacity: 0.2; transform: scale(1); }
                50% { opacity: 0.5; transform: scale(1.05); }
            }
            .animate-pulse-glow {
                animation: pulse-glow 3s ease-in-out infinite;
            }
        `}</style>
    );

    const smoothScrollY = useSpring(scrollY, { stiffness: 60, damping: 25, restDelta: 0.001 });
    const opacity = useTransform(smoothScrollY, [0, 100], [1, 0.5]);
    const scale = useTransform(smoothScrollY, [0, 100], [1, 0.95]);

    // Animation Variants
    const containerVariants: any = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants: any = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] }
        }
    };

    const sectionVariants: any = {
        hidden: { opacity: 0, y: 50 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 1.5, ease: [0.16, 1, 0.3, 1] }
        }
    };

    return (
        <div className="min-h-screen bg-transparent font-sans selection:bg-primary/30 selection:text-primary relative overflow-hidden">
            {styleTag}
            
            <LandingBackground />

            {/* Navbar */}
            <nav className={`fixed w-full z-50 transition-all duration-500 px-6 py-4 ${isScrolled ? 'top-2' : 'top-0'}`}>
                <div className={`max-w-7xl mx-auto px-6 lg:px-8 rounded-2xl transition-all duration-500 ${isScrolled ? 'bg-surface/70 backdrop-blur-2xl border border-border/50 shadow-2xl py-3' : 'bg-transparent py-5'}`}>
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center gap-3 group cursor-pointer">
                            <div className="relative">
                                <div className="absolute inset-0 bg-primary blur-md opacity-40 group-hover:opacity-60 transition-opacity rounded-full" />
                                <BookOpen className="w-8 h-8 text-primary relative z-10 transform group-hover:scale-105 transition-transform" />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-text">
                                EduFlow<span className="text-primary">.</span>
                            </span>
                        </div>
                        <div className="flex items-center gap-6">
                            <ThemeToggle />
                            <Link to="/login" className="hidden sm:block text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary font-semibold transition-colors">
                                Sign In
                            </Link>
                            <Link to="/login" className="bg-gradient-to-r from-primary to-secondary hover:from-primary-dark hover:to-primary text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-52 lg:pb-32 overflow-hidden min-h-[90vh] flex items-center">
                {/* Section-Specific In-place Glows */}
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/20 dark:bg-primary/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none mix-blend-screen overflow-hidden" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-secondary/20 dark:bg-secondary/10 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/3 pointer-events-none mix-blend-screen overflow-hidden" />

                <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10 w-full mb-10">
                    <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
                        <div className="max-w-3xl">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-border shadow-sm mb-8"
                            >
                                <Sparkles className="w-4 h-4 text-warning animate-pulse" />
                                <span className="text-sm font-bold text-text tracking-wide">Version 2.0 is now live</span>
                            </motion.div>

                            <div className="overflow-hidden">
                                <motion.h1
                                    className="text-6xl sm:text-7xl lg:text-8xl font-serif text-text/90 leading-[0.9] mb-10"
                                >
                                    <span className="whitespace-nowrap inline-block font-light tracking-tight">
                                        <SplitText text="The Modern" delay={0.1} />
                                    </span>
                                    <span className="inline-block flex items-center gap-4 mt-2">
                                        <div className="h-[1px] w-20 bg-text/30" />
                                        <span className="font-light tracking-tight text-text/60 text-5xl lg:text-7xl"><SplitText text="OS for" delay={0.4} /></span>
                                    </span>
                                    <br />
                                    <span className="inline-block italic font-medium mt-4 text-transparent bg-clip-text bg-gradient-to-br from-text via-text/80 to-text/40 drop-shadow-lg">
                                        <SplitText text="Educational Excellence." delay={0.6} type="words" />
                                    </span>
                                </motion.h1>
                            </div>

                            <div className="overflow-hidden">
                                <motion.p
                                    initial={{ opacity: 0, y: 50 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
                                    className="text-xl text-text-muted leading-relaxed max-w-xl mb-12 font-medium"
                                >
                                    A unified workspace for students, teachers, and admins to collaborate, evaluate, and grow. Experience zero-compromise academic integrity powered by AI.
                                </motion.p>
                            </div>

                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
                                    className="flex flex-col sm:flex-row gap-5"
                                >
                                    <Link 
                                        to="/login" 
                                        className="relative group px-10 py-5 text-xl font-black rounded-[2rem] text-white overflow-hidden shadow-2xl hover:shadow-primary/40 transition-all active:scale-95"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-primary via-secondary to-primary animate-gradient-slow" />
                                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                        <span className="relative z-10 flex items-center gap-2">
                                            Get Started <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform duration-300" />
                                        </span>
                                    </Link>
                                    <a 
                                        href="#features" 
                                        className="flex justify-center items-center gap-2 px-10 py-5 text-xl font-black rounded-[2rem] text-text bg-surface border-2 border-border hover:border-primary/40 transition-all shadow-sm group hover:bg-primary/5"
                                    >
                                        <motion.span whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex items-center gap-2">
                                            Explore <ChevronRight className="w-6 h-6 group-hover:translate-x-1 group-hover:text-primary transition-all" />
                                        </motion.span>
                                    </a>
                                </motion.div>
                        </div>

                        {/* Holographic Teacher */}
                        <motion.div
                            style={{ opacity, scale, y: useTransform(scrollY, [0, 500], [0, 80]) }}
                            className="hidden lg:block relative z-10"
                        >
                            <HolographicTeacher />
                        </motion.div>
                    </div>
                </div>
            </section>

            <SectionDivider icon={Sparkles} />

            {/* Value Highlights Section (Replaces Stats) */}
            <motion.section 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                variants={containerVariants}
                className="pb-32 relative z-10"
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-8 border-x border-border/20 py-12 relative">
                    {/* Architectural corner accents */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-border/50" />
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-border/50" />
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-6 h-auto md:h-[600px]">
                        {/* Bento Item 1: Large Main Feature */}
                        <motion.div
                            variants={itemVariants}
                            whileHover={{ y: -10, scale: 1.01 }}
                            className="md:col-span-2 md:row-span-2 p-10 bg-surface/30 border border-border/40 hover:border-primary/30 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all group overflow-hidden relative flex flex-col justify-between"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div>
                                <div className="w-16 h-16 rounded-none border border-primary/20 bg-primary/5 flex items-center justify-center mb-8 relative z-10">
                                    <ShieldCheck className="w-6 h-6 stroke-[1] text-primary group-hover:rotate-12 transition-transform" />
                                </div>
                                <h4 className="text-5xl lg:text-6xl font-serif text-text/90 mb-6 tracking-tight leading-[1.1] relative z-10">Academic Integrity<br/><span className="italic font-light">Reimagined.</span></h4>
                                <p className="text-lg text-text-muted leading-relaxed font-light relative z-10 w-10/12">Our AI engine analyzes structural patterns to ensure authentic student submissions with 99.9% accuracy.</p>
                            </div>
                            <div className="relative z-10 mt-12 pt-8 border-t border-border/30">
                                <div className="flex -space-x-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="w-12 h-12 rounded-full border-4 border-surface bg-border relative overflow-hidden">
                                            <div className="absolute inset-0 bg-primary/20 animate-pulse" />
                                        </div>
                                    ))}
                                    <div className="w-12 h-12 rounded-full border-4 border-surface bg-primary flex items-center justify-center text-white font-bold text-xs ring-2 ring-primary/20">
                                        +5k
                                    </div>
                                </div>
                                <p className="mt-4 text-sm font-bold text-text-muted uppercase tracking-widest">Trusted by leading institutions</p>
                            </div>
                        </motion.div>

                        {/* Bento Item 2: Medium Feature */}
                        <motion.div
                            variants={itemVariants}
                            whileHover={{ y: -5, scale: 1.02 }}
                            className="md:col-span-2 p-8 rounded-[2.5rem] bg-surface/50 border border-border/50 shadow-sm hover:shadow-2xl hover:shadow-secondary/5 transition-all group relative overflow-hidden flex items-center gap-8"
                        >
                             <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             <div className="w-14 h-14 shrink-0 rounded-2xl bg-secondary/10 flex items-center justify-center relative z-10">
                                <Users className="w-7 h-7 text-secondary group-hover:scale-110 transition-transform" />
                            </div>
                            <div className="relative z-10">
                                <h4 className="text-2xl font-black text-text mb-2 tracking-tight">Centralized Hub</h4>
                                <p className="text-text-muted font-medium text-sm leading-relaxed">One platform for students, teachers, and admins to collaborate seamlessly.</p>
                            </div>
                        </motion.div>

                        {/* Bento Item 3: Small Feature */}
                        <motion.div
                            variants={itemVariants}
                            whileHover={{ y: -5, scale: 1.02 }}
                            className="p-8 rounded-[2.5rem] bg-surface/50 border border-border/50 shadow-sm hover:shadow-2xl hover:shadow-accent/5 transition-all group relative overflow-hidden"
                        >
                             <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-6 relative z-10">
                                <MessageSquare className="w-6 h-6 text-accent" />
                            </div>
                            <h4 className="text-xl font-black text-text mb-2 tracking-tight">Real-time Chat</h4>
                             <p className="text-text-muted font-medium text-xs">Instant feedback loop.</p>
                        </motion.div>

                        {/* Bento Item 4: Small Feature */}
                        <motion.div
                            variants={itemVariants}
                            whileHover={{ y: -5, scale: 1.02 }}
                            className="p-8 rounded-[2.5rem] bg-surface/50 border border-border/50 shadow-sm hover:shadow-2xl hover:shadow-warning/5 transition-all group relative overflow-hidden flex flex-col justify-between"
                        >
                             <div className="absolute inset-0 bg-gradient-to-br from-warning/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center relative z-10">
                                <Zap className="w-6 h-6 text-warning" />
                            </div>
                            <div className="relative z-10 mt-4">
                                <h4 className="text-xl font-black text-text mb-1 tracking-tight">Rapid Reviews</h4>
                                <div className="h-1 w-full bg-border/30 rounded-full mt-2">
                                    <motion.div initial={{ width: 0 }} whileInView={{ width: "80%" }} transition={{ duration: 1 }} className="h-full bg-warning rounded-full" />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            <SectionDivider icon={Zap} />

            {/* Features Section (Role-Based) */}
            <motion.section 
                id="features" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.1 }}
                variants={containerVariants}
                className="py-32 bg-surface/30 backdrop-blur-sm relative border-y border-border/20"
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-8 border-x border-border/20 py-12 relative">
                    <div className="absolute inset-0 bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />
                    <motion.div variants={itemVariants} className="text-center mb-24">
                        <h2 className="text-5xl lg:text-7xl font-serif text-text/90 tracking-tight mb-6">Designed for <span className="italic font-light text-primary/80">Every Role.</span></h2>
                        <div className="w-px h-16 bg-border/40 mx-auto my-8" />
                        <p className="text-lg text-text-muted max-w-2xl mx-auto font-light">Tailored interfaces that empower users to focus on what matters most.</p>
                    </motion.div>

                    <div className="space-y-32">
                        {/* Admin Role */}
                        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
                            <div className="order-1 md:order-1 group">
                                <FeatureBadge text="🚀 Smart Automation Enabled" color="primary" />
                                <RoleCard 
                                    title="The Admin Hub"
                                    color="primary"
                                    delay={0.1}
                                    features={[
                                        "Centralized Department Management",
                                        "Redeem Code Based Security",
                                        "System-wide Performance Analytics",
                                        "Resource Control & Auditing"
                                    ]}
                                />
                                <div className="space-y-8">
                                    <StatStrip stats={[
                                        { icon: <Users className="w-3 h-3" />, label: "4.2k Active Admins" },
                                        { icon: <ShieldCheck className="w-3 h-3" />, label: "99.9% Uptime" }
                                    ]} />
                                    <div className="mt-8 flex items-center gap-6 text-[10px] md:text-sm font-black text-text-muted/60 lowercase italic border-t border-border/10 pt-6">
                                        <span className="uppercase tracking-widest not-italic opacity-50 mr-2">Used by:</span>
                                        <span className="hover:text-primary transition-colors cursor-default">• Schools</span>
                                        <span className="hover:text-primary transition-colors cursor-default">• Coaching Institutes</span>
                                        <span className="hover:text-primary transition-colors cursor-default">• Universities</span>
                                    </div>
                                </div>
                            </div>
                            <motion.div 
                                initial={{ opacity: 0, x: 100, filter: "blur(10px)" }}
                                whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                                className="order-2 md:order-2 relative"
                            >
                                <div className="absolute inset-0 bg-primary/20 blur-[120px] opacity-20" />
                                <GlassCard glow accentColor="primary" className="p-0 h-full flex flex-col shadow-2xl bg-surface/40 group/admin overflow-hidden border-border/50">
                                    <div className="flex-1 flex">
                                        {/* Mini Sidebar */}
                                        <div className="w-16 border-r border-border/50 p-4 flex flex-col gap-4 items-center bg-primary/5">
                                            <div className="w-8 h-8 rounded-lg bg-primary/20 animate-pulse" />
                                            {[1, 2, 3].map(i => (
                                                <div key={i} className="w-6 h-6 rounded-md bg-border/50 hover:bg-primary/20 transition-colors cursor-pointer" />
                                            ))}
                                        </div>
                                        {/* Main Content Area */}
                                        <div className="flex-1 p-8 space-y-8">
                                            <div className="flex justify-between items-center">
                                                <div className="space-y-1">
                                                    <div className="h-4 w-32 bg-border/50 rounded-full" />
                                                    <div className="text-[10px] text-text-muted font-bold tracking-tight">Updated 2 min ago</div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Sparkline color="primary" />
                                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-black italic shadow-inner">
                                                        +12%
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                {[
                                                    { label: 'Active', val: 82, color: 'primary' },
                                                    { label: 'Pending', val: 45, color: 'secondary' },
                                                    { label: 'Alerts', val: 12, color: 'warning' }
                                                ].map((item, i) => (
                                                    <div key={i} className="p-4 rounded-xl bg-surface border border-border/50 space-y-3 hover:border-primary/30 transition-colors group/stat">
                                                        <div className="flex justify-between items-center">
                                                            <div className="text-[8px] font-black text-text-muted uppercase tracking-widest">{item.label}</div>
                                                            <div className={`w-1.5 h-1.5 rounded-full bg-${item.color} ${i===0?'animate-pulse':''}`} />
                                                        </div>
                                                        <ProgressBar progress={item.val} color={item.color} />
                                                        <div className="text-xs font-black text-text italic"><CountUp to={item.val} suffix="%" /></div>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="space-y-3">
                                                {[1, 2].map(i => (
                                                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/10 hover:bg-primary/10 transition-all cursor-pointer group/row">
                                                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary group-hover/row:scale-110 transition-transform">
                                                            <Zap className="w-5 h-5" />
                                                        </div>
                                                        <div className="space-y-1.5 flex-1">
                                                            <div className="h-2 w-1/2 bg-text/20 rounded-full" />
                                                            <div className="h-1.5 w-1/4 bg-text/10 rounded-full" />
                                                        </div>
                                                        <div className="px-3 py-1 rounded-full bg-success/10 text-[8px] font-black text-success uppercase">Active</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <CornerStatus color="primary" />
                                    {/* Status Bar */}
                                    <MockStatusBar 
                                        left="System Optimal"
                                        right="Build 2.01.4b"
                                        color="success"
                                    />
                                </GlassCard>
                            </motion.div>
                        </motion.div>

                        {/* Teacher Role */}
                        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
                            <motion.div 
                                initial={{ opacity: 0, x: -100, filter: "blur(10px)" }}
                                whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                                className="order-2 md:order-1 relative"
                            >
                                <div className="absolute inset-0 bg-secondary/20 blur-[120px] opacity-20" />
                                <GlassCard glow accentColor="secondary" className="p-0 h-full flex flex-col shadow-2xl bg-surface/40 group/teacher overflow-hidden border-border/50">
                                    <div className="bg-secondary/10 p-4 border-b border-secondary/20 flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-white shadow-lg shadow-secondary/20">
                                                <Users className="w-5 h-5" />
                                            </div>
                                            <div className="text-[10px] font-black text-secondary uppercase tracking-widest">Ongoing: Discrete Mathematics</div>
                                        </div>
                                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/20">
                                            <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping" />
                                            <span className="text-[8px] font-black text-secondary uppercase italic">Live Session</span>
                                        </div>
                                    </div>
                                    <div className="flex-1 p-8 space-y-8">
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <div className="h-2 w-24 bg-text/10 rounded-full" />
                                                <div className="space-y-3">
                                                    {[1, 2, 3].map(i => (
                                                        <div key={i} className="flex items-center gap-3 group/student-row">
                                                            <div className="w-8 h-8 rounded-full bg-border/40 border border-white/5 overflow-hidden ring-2 ring-transparent group-hover/student-row:ring-secondary/30 transition-all" />
                                                            <div className="space-y-1 flex-1">
                                                                <div className="h-1.5 w-16 bg-border/60 rounded-full" />
                                                                <div className="h-1 w-8 bg-border/20 rounded-full" />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="p-6 rounded-2xl bg-surface border border-border/50 flex flex-col justify-between hover:border-secondary/30 transition-colors shadow-sm">
                                                <div className="flex justify-between items-center mb-4">
                                                    <div className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-tight">Submissions<br/>Progress</div>
                                                    <div className="p-2 rounded-lg bg-secondary/10">
                                                        <Sparkline color="secondary" />
                                                    </div>
                                                </div>
                                                <div className="text-5xl font-black text-secondary italic mb-6">
                                                    <CountUp to={24} suffix="/32" />
                                                </div>
                                                <div className="space-y-3">
                                                    <ProgressBar progress={75} color="secondary" />
                                                    <div className="flex justify-between items-center">
                                                        <div className="text-[7px] text-text-muted font-bold uppercase tracking-tighter">75% Complete</div>
                                                        <div className="text-[8px] text-secondary font-bold italic">+8 new</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        {/* AI Grading Notification */}
                                        <motion.div 
                                            animate={{ y: [0, -4, 0] }}
                                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                            className="p-4 rounded-2xl bg-white/5 border border-secondary/20 flex items-center justify-between group/ai-box hover:bg-white/10 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-secondary/15 flex items-center justify-center text-secondary relative overflow-hidden">
                                                    <TrendingUp className="w-6 h-6 relative z-10" />
                                                    <motion.div 
                                                        animate={{ rotate: 360 }}
                                                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                                                        className="absolute inset-0 bg-gradient-to-tr from-secondary/20 to-transparent"
                                                    />
                                                </div>
                                                <div className="text-left">
                                                    <div className="font-black text-text text-[11px] leading-tight">AI Semantic Grading <br/>Active</div>
                                                    <div className="text-[9px] text-secondary font-bold animate-pulse mt-0.5">Calculating Style Patterns...</div>
                                                </div>
                                            </div>
                                            <div className="flex -space-x-2">
                                                {[1,2,3].map(i => (
                                                    <div key={i} className="w-7 h-7 rounded-full border-2 border-surface bg-border/40 backdrop-blur-sm" />
                                                ))}
                                            </div>
                                        </motion.div>
                                    </div>
                                </GlassCard>
                            </motion.div>
                            <div className="order-1 md:order-2 group text-left md:text-right">
                                <FeatureBadge text="🤖 AI Grading Active" color="secondary" />
                                <RoleCard 
                                    align="right"
                                    title="The Educator Suite"
                                    color="secondary"
                                    delay={0.2}
                                    features={[
                                        "Dynamic Group Creation",
                                        "AI-Powered Assignment Review",
                                        "Real-time Chat with Students",
                                        "Assignment Progress Tracking"
                                    ]}
                                />
                                <div className="space-y-8">
                                    <StatStrip stats={[
                                        { icon: <TrendingUp className="w-3 h-3" />, label: "85% Grading Speed" },
                                        { icon: <MessageSquare className="w-3 h-3" />, label: "Instant Feedback" }
                                    ]} align="right" />
                                    <div className="mt-8 flex items-center justify-end gap-6 text-[10px] md:text-sm font-black text-text-muted/60 lowercase italic border-t border-border/10 pt-6">
                                        <span className="uppercase tracking-widest not-italic opacity-50 mr-2">Used by:</span>
                                        <span className="hover:text-secondary transition-colors cursor-default">• Schools</span>
                                        <span className="hover:text-secondary transition-colors cursor-default">• Coaching Institutes</span>
                                        <span className="hover:text-secondary transition-colors cursor-default">• Universities</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Student Role */}
                        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
                            <div className="order-1 md:order-1 group">
                                <FeatureBadge text="📊 Personalized Insights" color="accent" />
                                <RoleCard 
                                    title="The Student Portal"
                                    color="accent"
                                    delay={0.3}
                                    features={[
                                        "Interactive Performance Dashboard",
                                        "AI-Assisted Task Submissions",
                                        "Resource Repository",
                                        "Peer & Teacher Communication"
                                    ]}
                                />
                                <div className="space-y-8">
                                    <StatStrip stats={[
                                        { icon: <TrendingUp className="w-3 h-3" />, label: "Top 5% Performer" },
                                        { icon: <CheckCircle2 className="w-3 h-3" />, label: "12 Tasks Completed" }
                                    ]} />
                                    <div className="mt-8 flex items-center gap-6 text-[10px] md:text-sm font-black text-text-muted/60 lowercase italic border-t border-border/10 pt-6">
                                        <span className="uppercase tracking-widest not-italic opacity-50 mr-2">Used by:</span>
                                        <span className="hover:text-accent transition-colors cursor-default">• Schools</span>
                                        <span className="hover:text-accent transition-colors cursor-default">• Coaching Institutes</span>
                                        <span className="hover:text-accent transition-colors cursor-default">• Universities</span>
                                    </div>
                                </div>
                            </div>
                            <motion.div 
                                initial={{ opacity: 0, x: 100, filter: "blur(10px)" }}
                                whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                                className="order-2 md:order-2 relative"
                            >
                                <div className="absolute inset-0 bg-accent/20 blur-[120px] opacity-20" />
                                <GlassCard glow accentColor="accent" className="p-0 h-full flex flex-col shadow-2xl bg-surface/40 group/student overflow-hidden border-border/50">
                                    <div className="p-4 border-b border-border/50 flex justify-between items-center bg-accent/5 backdrop-blur-md">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                                                <Sparkles className="w-3 h-3" />
                                            </div>
                                            <div className="h-2 w-20 bg-text/20 rounded-full" />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="h-1.5 w-12 bg-accent/10 rounded-full" />
                                            <ArrowRight className="w-4 h-4 text-accent" />
                                        </div>
                                    </div>
                                    <div className="flex-1 p-8 flex gap-8">
                                        <div className="w-1/3 flex flex-col justify-between">
                                            <div className="space-y-4">
                                                <div className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Global Rank</div>
                                                <div className="text-4xl font-black text-accent italic drop-shadow-sm">
                                                    <CountUp to={12} prefix="#" />
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-success capitalize">
                                                    <TrendingUp className="w-3 h-3" /> +3 this week
                                                </div>
                                            </div>
                                            <div className="relative w-20 h-20 group/circle">
                                                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                                                    <path className="text-accent/10" strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="2.5" />
                                                    <motion.path 
                                                        initial={{ strokeDasharray: "0, 100" }} 
                                                        whileInView={{ strokeDasharray: "85, 100" }} 
                                                        transition={{ duration: 2, ease: "easeOut" }}
                                                        className="text-accent shadow-lg" 
                                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                                                        fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" 
                                                    />
                                                </svg>
                                                <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-text group-hover/circle:scale-110 transition-transform">85%</div>
                                            </div>
                                        </div>
                                        <div className="flex-1 space-y-5">
                                            <div className="flex justify-between items-center">
                                                <div className="h-2 w-24 bg-text/10 rounded-full" />
                                                <Sparkline color="accent" />
                                            </div>
                                            {[
                                                { label: 'Physics HW', progress: 100, status: 'Graded' },
                                                { label: 'Calculus Quiz', progress: 45, status: 'Pending' },
                                                { label: 'History Essay', progress: 0, status: 'New' }
                                            ].map((task, i) => (
                                                <div key={i} className="p-4 rounded-xl bg-surface border border-border/50 flex flex-col gap-3 hover:bg-accent/5 hover:border-accent/20 transition-all cursor-pointer group/task">
                                                    <div className="flex justify-between items-center">
                                                        <div className="text-[10px] font-bold text-text flex items-center gap-2">
                                                            <div className={`w-1.5 h-1.5 rounded-full ${task.progress === 100 ? 'bg-success' : 'bg-accent'}`} />
                                                            {task.label}
                                                        </div>
                                                        <div className={`text-[8px] font-black uppercase tracking-widest ${task.progress === 100 ? 'text-success' : 'text-accent'}`}>{task.status}</div>
                                                    </div>
                                                    <ProgressBar progress={task.progress} color="accent" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <CornerStatus color="accent" />
                                    <MockStatusBar 
                                        left="Assignment AI Scan Verified"
                                        right="Confidence 99.8%"
                                        color="accent"
                                    />
                                </GlassCard>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            {/* Mid-Page CTA Section */}
            <motion.section
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="py-20 relative z-10"
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="relative overflow-hidden rounded-[3rem] p-16 md:p-24 text-center border border-border/50 bg-surface/30 backdrop-blur-3xl shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10" />
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent shadow-[0_0_20px_rgba(var(--glow-rgb),0.5)]" />
                        
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.8 }}
                            className="relative z-10"
                        >
                            <h2 className="text-5xl md:text-7xl font-serif text-text/90 mb-10 tracking-tight leading-tight">Ready to transform your <br /><span className="italic font-light text-primary/80">academic workflow?</span></h2>
                            <p className="text-xl text-text-muted max-w-2xl mx-auto mb-16 font-medium">Join thousands of students and educators already achieving more with EduFlow.</p>
                            
                            <div className="flex flex-col sm:flex-row justify-center gap-6">
                                <Link 
                                    to="/login" 
                                    className="px-12 py-6 text-xl font-black rounded-[2rem] text-white bg-gradient-to-r from-primary to-secondary hover:shadow-2xl hover:shadow-primary/40 transition-all group overflow-hidden relative"
                                >
                                    <span className="relative z-10">Get Started Now</span>
                                    <motion.div 
                                        animate={{ x: ["-100%", "100%"] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="absolute inset-0 bg-white/20 -skew-x-12"
                                    />
                                </Link>
                                <a 
                                    href="#contact" 
                                    className="px-12 py-6 text-xl font-black rounded-[2rem] text-text border-2 border-border hover:border-primary/40 transition-all"
                                >
                                    Book a Demo
                                </a>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            <motion.section 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={sectionVariants}
                className="py-32 relative overflow-hidden"
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-8 border-x border-border/20 py-12 relative">
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-border/50" />
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-border/50" />
                    <div className="absolute inset-0 bg-secondary/5 blur-[100px] -z-10" />
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-secondary/5 to-primary/5 rounded-[4rem] blur-3xl -z-10" />
                        <div className="grid lg:grid-cols-2 gap-16 items-center p-12 md:p-20 border border-border/50 rounded-[4rem] bg-surface/50 backdrop-blur-md">
                            {/* Left: Text */}
                            <motion.div variants={containerVariants}>
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary font-bold text-xs uppercase tracking-widest mb-6">
                                    <Users className="w-4 h-4" /> Educator Workflow
                                </div>
                                <h3 className="text-4xl md:text-6xl font-serif text-text/90 mb-8 tracking-tight leading-tight">
                                    Teach, assign, <br /><span className="italic font-light text-secondary/80">track — seamlessly.</span>
                                </h3>
                                <p className="text-xl text-text-muted leading-relaxed mb-10 font-medium">
                                    From your first slide to a student's final submission — EduFlow keeps the entire teaching loop connected, intelligent, and effortless.
                                </p>
                                <div className="space-y-4">
                                    {[
                                        'Create an engaging lesson',
                                        'Draft & send tasks in seconds',
                                        'Track submissions in real-time',
                                    ].map((item, i) => (
                                        <motion.div key={i} variants={itemVariants} className="flex items-center gap-3 text-lg font-bold text-text">
                                            <CheckCircle2 className="w-6 h-6 text-secondary flex-shrink-0" /> {item}
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>

                            {/* Right: Animated Teacher → Task Flow mockup */}
                            <TeacherFlowCard />
                        </div>
                    </div>
                </div>
            </motion.section>

            {/* How It Works Section */}
            <motion.section 
                id="how-it-works" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.1 }}
                variants={containerVariants}
                className="py-32 relative overflow-hidden"
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-8 border-x border-border/20 py-12 relative">
                    {/* Architectural corner accents */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-border/50" />
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-border/50" />
                    <motion.div variants={itemVariants} className="text-center mb-20">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest mb-6">
                            <Sparkles className="w-4 h-4" /> The Workflow
                        </div>
                        <h2 className="text-5xl lg:text-6xl font-serif text-text/90 tracking-tight mb-6"><span className="italic font-light text-primary/80">Simplicity</span> by Design</h2>
                        <p className="text-xl text-text-muted max-w-2xl mx-auto font-medium leading-relaxed">Everything you need to manage a modern educational environment in four easy steps.</p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 relative">
                        <div className="hidden md:block absolute top-[2.5rem] left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-primary/5 via-primary/20 to-primary/5" />
                        
                        {[
                            { step: "01", title: "Configure", desc: "Admin sets up departments, years, and assigned teachers.", icon: ShieldCheck },
                            { step: "02", title: "Collaborate", desc: "Teachers create groups and assign curriculum tasks.", icon: Users },
                            { step: "03", title: "Submit", desc: "Students submit work via a secure, AI-monitored portal.", icon: ArrowRight },
                            { step: "04", title: "Evaluate", desc: "AI-assisted reviews provide instant integrity feedback.", icon: BrainCircuit },
                        ].map((item, idx) => (
                            <motion.div
                                key={idx}
                                variants={itemVariants}
                                whileHover={{ scale: 1.05 }}
                                className={`relative z-10 text-center ${idx % 2 !== 0 ? 'md:mt-16' : ''}`}
                            >
                                <div className="w-20 h-20 rounded-[2.5rem] bg-surface border-4 border-border flex items-center justify-center text-primary mb-8 mx-auto shadow-xl group transition-all">
                                    <item.icon className="w-8 h-8 group-hover:rotate-12 transition-transform" />
                                </div>
                                <h4 className="text-xl font-black text-text mb-3">{item.step}. {item.title}</h4>
                                <p className="text-sm text-text-muted font-medium leading-relaxed">{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.section>

            {/* Security Section */}
            <motion.section 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                variants={sectionVariants}
                className="py-32 relative z-10"
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-8 border-x border-border/20 py-12 relative">
                    {/* Architectural corner accents */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-border/50" />
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-border/50" />
                    <GlassCard className="p-12 md:p-20 rounded-[4rem] bg-gradient-to-br from-primary/10 via-surface to-secondary/10 border-2 border-primary/20 flex flex-col md:flex-row items-center gap-12 overflow-hidden relative group">
                        <div className="absolute top-0 right-0 p-20 opacity-5 group-hover:opacity-10 transition-opacity">
                            <ShieldCheck className="w-96 h-96 text-primary" />
                        </div>
                        <div className="flex-1 relative z-10 text-center md:text-left">
                            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-black/20 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest mb-8">
                                <ShieldCheck className="w-4 h-4" /> Security & Privacy
                            </motion.div>
                            <motion.h2 variants={itemVariants} className="text-5xl lg:text-6xl font-serif text-text/90 tracking-tight mb-8 leading-tight">Your Data, Secure <br /><span className="italic font-light text-primary/80">by Architecture.</span></motion.h2>
                            <motion.p variants={itemVariants} className="text-xl text-text-muted font-medium mb-10 leading-relaxed max-w-xl">We encrypt every byte, enforce strict role-based access, and use isolated AI environments to protect institutional intellectual property.</motion.p>
                            <div className="flex flex-wrap gap-6 justify-center md:justify-start">
                                {["AES-256 Encryption", "RBAC Enforcement", "Audit Logs", "VPC Isolation"].map((t, idx) => (
                                    <motion.div key={idx} variants={itemVariants} className="flex items-center gap-2 text-sm font-black text-text">
                                        <CheckCircle2 className="w-4 h-4 text-primary" /> {t}
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </GlassCard>
                </div>
            </motion.section>

            <SectionDivider icon={BookOpen} />

            {/* Final CTA Section */}
            <motion.section 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false }}
                variants={sectionVariants}
                className="py-32 relative z-10 overflow-hidden"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/10 opacity-40 blur-[120px]" />
                <div className="max-w-5xl mx-auto px-6 lg:px-8 text-center relative z-10 py-12 border-x border-border/20">
                    {/* Architectural corner accents */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-border/50" />
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-border/50" />
                    <motion.div
                        variants={containerVariants}
                        className="space-y-12"
                    >
                        <motion.h2 variants={itemVariants} className="text-6xl sm:text-7xl lg:text-8xl font-serif text-text/90 tracking-tight mb-8 leading-[0.9]">
                            <span className="font-light">Build the institution</span> <br />
                            <span className="italic text-primary/80">of tomorrow, today.</span>
                        </motion.h2>
                        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-6">
                            <Link 
                                to="/login" 
                                className="w-full sm:w-auto px-12 py-6 text-2xl font-black rounded-[2.5rem] text-white bg-gradient-to-br from-primary to-secondary hover:shadow-2xl hover:shadow-primary/40 transition-all relative group overflow-hidden"
                            >
                                <span className="relative z-10">Launch Platform</span>
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                {/* Pulsing Glow */}
                                <div className="absolute -inset-2 bg-primary blur-2xl opacity-0 group-hover:opacity-30 rounded-full animate-pulse-glow" />
                            </Link>
                            <Link to="/login" className="w-full sm:w-auto px-12 py-6 text-2xl font-black rounded-[2.5rem] text-text bg-surface border-2 border-border hover:border-primary/30 transition-all shadow-sm">
                                Administrative Portal
                            </Link>
                        </motion.div>
                        <motion.p variants={itemVariants} className="text-text-muted font-bold text-lg">No credit card required. Free for verified institutions.</motion.p>
                    </motion.div>
                </div>
            </motion.section>

            {/* Footer */}
            <footer className="bg-surface border-t border-border py-16">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-12 md:gap-8 mb-16">
                        <div className="col-span-1 md:col-span-2">
                            <div className="flex items-center gap-2 mb-6">
                                <BookOpen className="w-8 h-8 text-primary" />
                                <span className="text-2xl font-black text-text">EduFlow.</span>
                            </div>
                            <p className="text-text-muted max-w-sm mb-6 font-medium">
                                The next-generation educational management system designed for maximum productivity and simplicity.
                            </p>
                            <div className="flex gap-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center cursor-pointer hover:bg-primary hover:text-white transition-colors">
                                        <div className="w-4 h-4 bg-current opacity-50 rounded-sm" />
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="font-bold text-text mb-6 uppercase tracking-wider text-sm">Product</h4>
                            <ul className="space-y-4 text-text-muted font-medium">
                                <li><a href="#features" className="hover:text-primary transition-colors">Features</a></li>
                                <li><Link to="/login" className="hover:text-primary transition-colors">Pricing</Link></li>
                                <li><Link to="/login" className="hover:text-primary transition-colors">Security</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-text mb-6 uppercase tracking-wider text-sm">Company</h4>
                            <ul className="space-y-4 text-text-muted font-medium">
                                <li><Link to="/login" className="hover:text-primary transition-colors">About Us</Link></li>
                                <li><Link to="/login" className="hover:text-primary transition-colors">Careers</Link></li>
                                <li><Link to="/login" className="hover:text-primary transition-colors">Contact</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-gray-500 dark:text-gray-500 font-medium">
                            &copy; {new Date().getFullYear()} EduFlow ecosystem. All rights reserved.
                        </p>
                        <div className="flex gap-6 text-sm font-medium text-gray-500 dark:text-gray-500">
                            <Link to="/login" className="hover:text-text dark:hover:text-white transition-colors">Privacy Policy</Link>
                            <Link to="/login" className="hover:text-text dark:hover:text-white transition-colors">Terms of Service</Link>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Back to Top */}
            <motion.button
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: isScrolled ? 1 : 0, scale: isScrolled ? 1 : 0.5 }}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center shadow-2xl z-[100] hover:scale-110 transition-transform hover-trigger"
            >
                <ChevronUp className="w-6 h-6" />
            </motion.button>
        </div>
    );
};

export default Landing;
