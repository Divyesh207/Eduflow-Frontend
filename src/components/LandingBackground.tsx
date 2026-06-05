import React from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';

const InteractiveParticleField = ({ mouseX, mouseY, springX, springY }: { mouseX: any, mouseY: any, springX: any, springY: any }) => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const particlesRef = React.useRef<any[]>([]);

    React.useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        
        const initParticles = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;

            const colors = [
                'rgba(79, 70, 229, 0.9)', 
                'rgba(147, 51, 234, 0.9)', 
                'rgba(236, 72, 153, 0.9)', 
                'rgba(56, 189, 248, 0.9)'
            ];
            const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ∑∫∞∆Ωπµ'.split('');
            const newParticles = [];
            const count = 300; 

            for (let i = 0; i < count; i++) {
                newParticles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 1.5,
                    vy: (Math.random() - 0.5) * 1.5,
                    size: Math.random() * 16 + 12,
                    char: chars[Math.floor(Math.random() * chars.length)],
                    color: colors[Math.floor(Math.random() * colors.length)],
                    rotation: Math.random() * Math.PI * 2,
                    spin: (Math.random() - 0.5) * 0.02
                });
            }
            particlesRef.current = newParticles;
        };

        const resize = () => {
            initParticles();
        };

        window.addEventListener('resize', resize);
        initParticles();

        const render = () => {
            try {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                const mx = mouseX.get();
                const my = mouseY.get();
                const sx = springX.get();
                const sy = springY.get();
                const R = 160; // Tighter interaction radius
                // Skip repulsion if mouse is in initial state
                const hasMouse = mx !== -100 && typeof mx === 'number' && !isNaN(mx);

                // 1. Draw Field Glow (Trailing smooth using spring)
                if (hasMouse) {
                    try {
                        const gradient = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
                        gradient.addColorStop(0, 'rgba(79, 70, 229, 0.35)');
                        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                        ctx.fillStyle = gradient;
                        ctx.beginPath();
                        ctx.arc(sx, sy, R, 0, Math.PI * 2);
                        ctx.fill();
                    } catch (e) {}
                }

                const particles = particlesRef.current;
                for (let i = 0; i < particles.length; i++) {
                    const p = particles[i];
                    
                    let isNear = false;
                    if (hasMouse) {
                        const dx = p.x - mx;
                        const dy = p.y - my;
                        const distSq = dx * dx + dy * dy;
                        
                        if (distSq < R * R && distSq > 0) {
                            isNear = true;
                            const dist = Math.sqrt(distSq);
                            const force = (R - dist) / R; 
                            const impulse = 42; // Softened but significant to trigger long-term drift
                            p.vx += (dx / dist) * force * impulse;
                            p.vy += (dy / dist) * force * impulse;
                            p.spin += (Math.random() - 0.5) * 0.4;
                        }
                    }

                    // Physics: Ultra-low friction for floating momentum
                    p.vx *= 0.988; 
                    p.vy *= 0.988;
                    p.spin *= 0.985;
                    
                    // Continuous ambient drift (Floating Everywhere)
                    p.vx += (Math.random() - 0.5) * 0.06;
                    p.vy += (Math.random() - 0.5) * 0.06;

                    p.x += p.vx;
                    p.y += p.vy;
                    p.rotation += p.spin;

                    // Screen Wrap
                    const pad = 100;
                    if (p.x < -pad) p.x = canvas.width + pad;
                    if (p.x > canvas.width + pad) p.x = -pad;
                    if (p.y < -pad) p.y = canvas.height + pad;
                    if (p.y > canvas.height + pad) p.y = -pad;

                    // Rendering
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation);
                    ctx.font = `bold ${p.size}px "Inter", sans-serif`;
                    ctx.fillStyle = p.color;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    
                    const speedSq = p.vx * p.vx + p.vy * p.vy;
                    if (speedSq > 3 || isNear) {
                        ctx.shadowBlur = 15;
                        ctx.shadowColor = p.color;
                        ctx.globalAlpha = 1.0;
                    } else {
                        ctx.globalAlpha = 0.45;
                    }

                    ctx.fillText(p.char, 0, 0);
                    ctx.restore();
                }

                // 2. Mouse-Follow Radial Light (Subtle Glow)
                const isTrackingMouse = sx !== -100 && !isNaN(sx);
                if (isTrackingMouse) {
                    const gradient = ctx.createRadialGradient(sx, sy, 0, sx, sy, 400);
                    gradient.addColorStop(0, 'rgba(79, 70, 229, 0.12)');
                    gradient.addColorStop(0.4, 'rgba(147, 51, 234, 0.04)');
                    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    ctx.fillStyle = gradient;
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }

                // 3. Parallax Particles (Layer 6: Slower, deeper)
                const px = mouseX.get() * 0.02;
                const py = mouseY.get() * 0.02;
                ctx.save();
                ctx.translate(px, py);
                for(let i=0; i<30; i++) {
                    ctx.beginPath();
                    ctx.arc((i * 137) % canvas.width, (i * 151) % canvas.height, 1, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                    ctx.fill();
                }
                ctx.restore();

            } catch (err) {
                // Silently recover
            }

            animationFrameId = requestAnimationFrame(render);
        };

        render();
        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resize);
        };
    }, [mouseX, mouseY, springX, springY]);

    return (
        <canvas 
            ref={canvasRef} 
            className="absolute inset-0 pointer-events-none" 
            style={{ zIndex: 1 }} 
        />
    );
};

export const LandingBackground = () => {
    const mouseX = useMotionValue(-100);
    const mouseY = useMotionValue(-100);
    const { scrollY } = useScroll();
    
    // Config for snappy but smooth followers
    const springConfig = { damping: 35, stiffness: 300 };
    const springX = useSpring(mouseX, springConfig);
    const springY = useSpring(mouseY, springConfig);
    const smoothScrollY = useSpring(scrollY, { damping: 20, stiffness: 100 });

    React.useEffect(() => {
        const handleMove = (e: MouseEvent | TouchEvent) => {
            if ('touches' in e && e.touches.length > 0) {
                mouseX.set(e.touches[0].clientX);
                mouseY.set(e.touches[0].clientY);
            } else if ('clientX' in e) {
                mouseX.set((e as MouseEvent).clientX);
                mouseY.set((e as MouseEvent).clientY);
            }
        };

        window.addEventListener('mousemove', handleMove);
        window.addEventListener('touchmove', handleMove, { passive: true });
        return () => {
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('touchmove', handleMove);
        };
    }, [mouseX, mouseY]);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden select-none" style={{ zIndex: -1 }}>
            {/* Layer 1: Base Dark Surface */}
            <div className="absolute inset-0 bg-surface" />
            
            {/* Layer 2: Subtle Animated Brand Gradient */}
            <div className="absolute inset-0 opacity-10 mix-blend-soft-light animate-gradient-slow bg-gradient-to-br from-primary/20 via-transparent to-secondary/20" />
            
            {/* Layer 3: Interactive Particle Field */}
            <InteractiveParticleField 
                mouseX={mouseX} 
                mouseY={mouseY} 
                springX={springX} 
                springY={springY} 
            />

            {/* Layer 4: Parallax Mesh Glows */}
            <motion.div 
                style={{ 
                    y: useTransform(smoothScrollY, [0, 2000], [0, 200])
                }}
                animate={{ 
                    rotate: [0, 45, 0],
                    scale: [1, 1.1, 1]
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-20%] left-[-10%] w-[100%] h-[100%] bg-primary/20 rounded-full blur-[120px] opacity-20 pointer-events-none"
            />
            
            <motion.div 
                style={{ 
                    y: useTransform(smoothScrollY, [0, 2000], [0, -200])
                }}
                animate={{ 
                    rotate: [0, -45, 0],
                    scale: [1.1, 1, 1.1]
                }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-[-20%] right-[-10%] w-[90%] h-[90%] bg-secondary/15 rounded-full blur-[140px] opacity-15 pointer-events-none"
            />

            {/* Layer 5: Technical Grid Overlay */}
            <div className="absolute inset-0 opacity-[0.05] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]" 
                 style={{ 
                     backgroundImage: 'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)', 
                     backgroundSize: '60px 60px' 
                 }} 
            />
        </div>
    );
};

export default LandingBackground;
