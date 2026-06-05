import React from 'react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular' | 'card';
    animation?: 'pulse' | 'wave' | 'none';
    width?: string | number;
    height?: string | number;
}

const Skeleton: React.FC<SkeletonProps> = ({
    className,
    variant = 'text',
    animation = 'pulse',
    width,
    height,
}) => {
    const baseClasses = "bg-gray-200 dark:bg-gray-800/80 overflow-hidden relative";

    const variantClasses = {
        text: "rounded h-4",
        circular: "rounded-full",
        rectangular: "rounded-lg",
        card: "rounded-2xl h-48",
    };

    const animationClasses = {
        pulse: "animate-pulse",
        wave: "", // Wave handled by framer-motion overlay
        none: "",
    };

    return (
        <div
            className={clsx(
                baseClasses,
                variantClasses[variant],
                animationClasses[animation],
                className
            )}
            style={{ width, height }}
        >
            {animation === 'wave' && (
                <motion.div
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/10 to-transparent"
                    animate={{ translateX: ['-100%', '100%'] }}
                    transition={{
                        repeat: Infinity,
                        duration: 1.5,
                        ease: "linear"
                    }}
                />
            )}
        </div>
    );
};

export default Skeleton;
