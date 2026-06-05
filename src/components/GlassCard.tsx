import React from 'react';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';

interface GlassCardProps extends HTMLMotionProps<"div"> {
    children?: React.ReactNode;
    hoverEffect?: boolean;
    glow?: boolean;
    accentColor?: 'primary' | 'secondary' | 'accent' | 'warning';
}

const GlassCard: React.FC<GlassCardProps> = ({ 
    children, 
    className = '', 
    hoverEffect = false, 
    glow = false,
    accentColor = 'primary',
    ...rest 
}) => {
    const baseClasses = `
        relative overflow-hidden
        bg-white/10 dark:bg-gray-900/40 
        backdrop-blur-2xl 
        border border-white/20 dark:border-white/10 
        rounded-[2rem] 
        shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] 
        dark:shadow-[0_16px_48px_0_rgba(0,0,0,0.3)]
        before:absolute before:inset-0 before:rounded-[2rem] before:bg-gradient-to-br before:from-white/5 before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:pointer-events-none
        after:absolute after:inset-0 after:rounded-[2rem] after:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] after:pointer-events-none
        transition-all duration-500
    `;

    const glowClasses = glow ? `hover:shadow-[0_0_40px_-10px_rgba(var(--glow-rgb),0.3)] hover:border-white/40` : '';
    
    // RGB values for brand colors
    const glowColors = {
        primary: '79, 70, 229',
        secondary: '147, 51, 234',
        accent: '236, 72, 153',
        warning: '245, 158, 11'
    };

    const style = glow ? { '--glow-rgb': glowColors[accentColor] } as React.CSSProperties : {};

    const hoverProps = hoverEffect ? {
        whileHover: { 
            y: -8, 
            scale: 1.02,
            transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as any }
        }
    } : {};

    return (
        <motion.div
            className={`${baseClasses} ${glowClasses} ${className}`}
            style={style}
            {...hoverProps}
            {...rest}
        >
            {children}
        </motion.div>
    );
};

export default GlassCard;
