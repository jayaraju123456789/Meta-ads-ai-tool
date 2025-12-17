"use client";

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface MetricCardProps {
    label: string;
    value: string | number;
    icon?: React.ReactNode;
    trend?: {
        value: number;
        direction: 'up' | 'down' | 'neutral';
    };
    comparison?: string;
    sparklineData?: number[];
    variant?: 'default' | 'success' | 'warning' | 'error';
}

export default function MetricCard({
    label,
    value,
    icon,
    trend,
    comparison,
    variant = 'default',
}: MetricCardProps) {
    const getTrendColor = () => {
        if (!trend) return '';
        if (trend.direction === 'up') return 'text-green-600';
        if (trend.direction === 'down') return 'text-red-600';
        return 'text-gray-500';
    };

    const getTrendIcon = () => {
        if (!trend) return null;
        if (trend.direction === 'up') return <TrendingUp className="w-4 h-4" />;
        if (trend.direction === 'down') return <TrendingDown className="w-4 h-4" />;
        return <Minus className="w-4 h-4" />;
    };

    const getVariantStyles = () => {
        switch (variant) {
            case 'success':
                return 'border-l-4 border-green-500';
            case 'warning':
                return 'border-l-4 border-yellow-500';
            case 'error':
                return 'border-l-4 border-red-500';
            default:
                return '';
        }
    };

    return (
        <div
            className={`bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-200 p-6 card-hover ${getVariantStyles()}`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
                    <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
                </div>
                {icon && (
                    <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        {icon}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3 text-sm">
                {trend && (
                    <div className={`flex items-center gap-1 font-medium ${getTrendColor()}`}>
                        {getTrendIcon()}
                        <span>{Math.abs(trend.value)}%</span>
                    </div>
                )}
                {comparison && (
                    <span className="text-gray-500">{comparison}</span>
                )}
            </div>
        </div>
    );
}
