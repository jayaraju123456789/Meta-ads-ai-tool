"use client";

import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export default function Navbar() {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-opacity-90 backdrop-blur-lg border-b border-white/5" style={{ background: 'rgba(15, 20, 25, 0.9)' }}>
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <Sparkles className="w-8 h-8 text-blue-500" />
                        <span className="text-xl font-bold text-white">Meta Ads AI</span>
                    </Link>

                    {/* Center Menu */}
                    <div className="hidden md:flex items-center gap-8">
                        <Link href="#features" className="text-gray-300 hover:text-white transition">
                            Workflows
                        </Link>
                        <Link href="#pricing" className="text-gray-300 hover:text-white transition">
                            Resources
                        </Link>
                        <Link href="#pricing" className="text-gray-300 hover:text-white transition">
                            Pricing
                        </Link>
                    </div>

                    {/* Auth Buttons */}
                    <div className="flex items-center gap-4">
                        <Link
                            href="/login"
                            className="text-gray-300 hover:text-white transition font-medium"
                        >
                            Login
                        </Link>
                        <Link
                            href="/dashboard"
                            className="px-6 py-2.5 gradient-button text-white rounded-lg font-semibold"
                        >
                            Try for Free
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
}
