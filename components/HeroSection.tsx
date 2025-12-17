"use client";

import Link from 'next/link';
import { Check } from 'lucide-react';

export default function HeroSection() {
    return (
        <section className="relative min-h-screen flex items-center justify-center dark-bg-gradient overflow-hidden">
            {/* Background overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30"></div>

            {/* Content */}
            <div className="relative z-10 max-w-5xl mx-auto px-6 py-32 text-center">
                <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
                    Get Full, Unlimited Access to Elijha – Completely Free
                </h1>

                <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
                    AI-powered Meta Ads automation for every advertiser. No credit card, no trial, just free forever.
                </p>

                {/* Feature Checkmarks */}
                <div className="flex flex-wrap items-center justify-center gap-8 mb-12">
                    <div className="flex items-center gap-2 text-gray-200">
                        <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                            <Check className="w-4 h-4 text-green-400" />
                        </div>
                        <span>100% Free Forever – No Credit Card Required</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-200">
                        <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                            <Check className="w-4 h-4 text-green-400" />
                        </div>
                        <span>Full AI Automation & Analytics</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-200">
                        <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                            <Check className="w-4 h-4 text-green-400" />
                        </div>
                        <span>Free Training + Live Support</span>
                    </div>
                </div>

                {/* CTA Button */}
                <Link
                    href="/dashboard"
                    className="inline-block px-10 py-4 gradient-button text-white rounded-xl font-bold text-lg shadow-2xl"
                >
                    Get Started
                </Link>
            </div>
        </section>
    );
}
