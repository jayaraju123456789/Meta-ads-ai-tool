"use client";

import { useState } from 'react';
import api from '@/lib/api';

export default function ConnectFacebookModal() {
    const [isAnimating, setIsAnimating] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConnect = async () => {
        setIsAnimating(true);
        setIsLoading(true);
        setError(null);

        try {
            // Get OAuth URL from backend
            const response = await api.get('/meta/auth-url');
            const { auth_url } = response.data;

            // Redirect to Facebook OAuth
            window.location.href = auth_url;
        } catch (err) {
            console.error('Failed to initiate Facebook connection:', err);
            setError('Failed to connect. Please try again.');
            setIsAnimating(false);
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)] px-4">
            <div className="max-w-md w-full dark-card p-12 text-center">
                <h2 className="text-3xl font-bold text-white mb-3">
                    Connect Facebook
                </h2>

                <p className="text-gray-400 mb-10 flex items-center justify-center gap-2">
                    <span className="text-orange-400">⚡</span>
                    Free trial, fast setup. Start by linking your Facebook accounts
                </p>

                {/* Facebook Icon with Ripple Animation */}
                <div className="mb-10">
                    <div className="relative inline-block">
                        {/* Outer ripple rings */}
                        <div className={`absolute inset-0 rounded-full border-2 border-blue-400/30 ${isAnimating ? 'animate-ping' : ''}`} style={{ width: '180px', height: '180px', left: '-30px', top: '-30px' }}></div>
                        <div className={`absolute inset-0 rounded-full border-2 border-blue-400/20 ${isAnimating ? 'animate-ping' : ''}`} style={{ width: '140px', height: '140px', left: '-10px', top: '-10px', animationDelay: '0.2s' }}></div>

                        {/* Facebook Icon Circle */}
                        <div className="relative w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-2xl">
                            <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-3 bg-red-900/20 border border-red-500/50 rounded-lg">
                        <p className="text-red-300 text-sm">{error}</p>
                    </div>
                )}

                {/* Connect Button */}
                <button
                    onClick={handleConnect}
                    disabled={isLoading}
                    className="w-full px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg mb-6 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    {isLoading ? 'Connecting...' : 'Connect Facebook'}
                </button>

                {/* Footer */}
                <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                        </svg>
                        <span>Meta</span>
                    </div>
                    <span>+</span>
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        <span>Google Partners</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
