"use client";

import React from 'react';
import { Sparkles, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export interface AIInsightCardProps {
    title: string;
    description: string;
    priority?: 'high' | 'medium' | 'low';
    impact?: string;
    onApply?: () => void;
    onDismiss?: () => void;
    category?: 'optimization' | 'warning' | 'opportunity';
}

export default function AIInsightCard({
    title,
    description,
    priority = 'medium',
    impact,
    onApply,
    onDismiss,
    category = 'optimization',
}: AIInsightCardProps) {
    const getPriorityColor = () => {
        switch (priority) {
            case 'high':
                return 'border-red-500 bg-red-50';
            case 'medium':
                return 'border-yellow-500 bg-yellow-50';
            case 'low':
                return 'border-blue-500 bg-blue-50';
            default:
                return 'border-gray-300 bg-gray-50';
        }
    };

    const getCategoryIcon = () => {
        switch (category) {
            case 'optimization':
                return <Sparkles className="w-5 h-5 text-indigo-600" />;
            case 'warning':
                return <AlertCircle className="w-5 h-5 text-yellow-600" />;
            case 'opportunity':
                return <CheckCircle className="w-5 h-5 text-green-600" />;
            default:
                return <Sparkles className="w-5 h-5 text-indigo-600" />;
        }
    };

    return (
        <div
            className={`rounded-xl border-l-4 p-5 shadow-md hover:shadow-lg transition-all duration-200 ${getPriorityColor()}`}
        >
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">{getCategoryIcon()}</div>
                <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">{title}</h4>
                        {priority && (
                            <span
                                className={`px-2 py-1 text-xs font-medium rounded-full ${priority === 'high'
                                        ? 'bg-red-100 text-red-700'
                                        : priority === 'medium'
                                            ? 'bg-yellow-100 text-yellow-700'
                                            : 'bg-blue-100 text-blue-700'
                                    }`}
                            >
                                {priority.toUpperCase()}
                            </span>
                        )}
                    </div>
                    <p className="text-gray-700 mb-3">{description}</p>
                    {impact && (
                        <div className="mb-4 p-3 bg-white/50 rounded-lg">
                            <p className="text-sm font-medium text-gray-600">
                                Expected Impact: <span className="text-green-600 font-semibold">{impact}</span>
                            </p>
                        </div>
                    )}
                    <div className="flex gap-3">
                        {onApply && (
                            <button
                                onClick={onApply}
                                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 font-medium text-sm flex items-center gap-2"
                            >
                                <CheckCircle className="w-4 h-4" />
                                Apply
                            </button>
                        )}
                        {onDismiss && (
                            <button
                                onClick={onDismiss}
                                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium text-sm flex items-center gap-2"
                            >
                                <XCircle className="w-4 h-4" />
                                Dismiss
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
