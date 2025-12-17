"use client";

import React from 'react';

export interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    hover?: boolean;
    gradient?: boolean;
}

export default function GlassCard({
    children,
    className = '',
    hover = true,
    gradient = false,
}: GlassCardProps) {
    const baseClasses = 'glass-card p-6';
    const hoverClasses = hover ? 'card-hover' : '';
    const gradientClasses = gradient
        ? 'bg-gradient-to-br from-white/80 to-white/60'
        : '';

    return (
        <div className={`${baseClasses} ${hoverClasses} ${gradientClasses} ${className}`}>
            {children}
        </div>
    );
}
