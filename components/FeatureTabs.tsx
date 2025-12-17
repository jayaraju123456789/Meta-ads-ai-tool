"use client";

import { Zap, Sparkles, BarChart3 } from 'lucide-react';

export default function FeatureTabs() {
    const features = [
        {
            icon: <Zap className="w-8 h-8" />,
            title: "Optimization",
            description: "Uncover hidden ad insights you can't find anywhere else."
        },
        {
            icon: <Sparkles className="w-8 h-8" />,
            title: "AI Ads",
            description: "Generate stunning AI ads with the end-to-end creative workflow."
        },
        {
            icon: <BarChart3 className="w-8 h-8" />,
            title: "Analytics",
            description: "Supercharge your Meta ads with the power of AI."
        }
    ];

    return (
        <section className="py-20 dark-bg-secondary">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="dark-card dark-card-hover p-8 text-center"
                        >
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 mb-6 text-blue-400">
                                {feature.icon}
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-4">{feature.title}</h3>
                            <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
