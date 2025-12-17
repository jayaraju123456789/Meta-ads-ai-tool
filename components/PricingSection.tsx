"use client";

import { Check, Sparkles, Zap } from 'lucide-react';
import Link from 'next/link';

interface PricingPlan {
    name: string;
    price: string;
    period?: string;
    description: string;
    features: string[];
    cta: string;
    ctaLink: string;
    badge?: string;
    highlighted?: boolean;
    icon?: React.ReactNode;
}

interface PricingSectionProps {
    plans?: PricingPlan[];
    onPlanSelect?: (planName: string) => void;
}

const defaultPlans: PricingPlan[] = [
    {
        name: "Elijha",
        price: "$0",
        period: "forever",
        description: "Get full, unlimited access – completely free for every user",
        features: [
            "Full platform access forever",
            "AI-powered campaign optimization",
            "Real-time performance analytics",
            "Automated bid management",
            "No credit card required"
        ],
        cta: "Start Free Forever",
        ctaLink: "/dashboard",
        badge: "Always Free",
        highlighted: true,
        icon: <Sparkles className="w-6 h-6" />
    },
    {
        name: "Elisha",
        price: "$10",
        period: "/month",
        description: "Best for scaling advertisers who need more",
        features: [
            "Everything in Elijha, plus:",
            "Advanced AI automation rules",
            "Priority support & training",
            "Custom reporting & insights",
            "Multi-account management"
        ],
        cta: "Upgrade to Elisha – $10/mo",
        ctaLink: "/dashboard",
        badge: "Pro",
        highlighted: false,
        icon: <Zap className="w-6 h-6" />
    }
];

export default function PricingSection({
    plans = defaultPlans,
    onPlanSelect
}: PricingSectionProps) {
    const handlePlanClick = (planName: string) => {
        if (onPlanSelect) {
            onPlanSelect(planName);
        }
    };

    return (
        <section id="pricing" className="py-24 dark-bg-primary">
            <div className="max-w-7xl mx-auto px-6">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-block px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full mb-6">
                        <p className="text-green-400 font-semibold text-sm">Elijha is Free Forever</p>
                    </div>
                    <h2 className="text-5xl font-bold text-white mb-6">
                        Simple, Transparent Pricing
                    </h2>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Start with Elijha for free, forever. Upgrade to Elisha when you need advanced features.
                    </p>
                </div>

                {/* Pricing Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {plans.map((plan, index) => (
                        <div
                            key={index}
                            className={`relative dark-card p-8 transition-all duration-300 ${plan.highlighted
                                ? 'ring-2 ring-blue-500 scale-105 shadow-2xl shadow-blue-500/20'
                                : 'hover:scale-102'
                                }`}
                        >
                            {/* Badge */}
                            {plan.badge && (
                                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                    <span className={`px-4 py-1 text-sm font-semibold rounded-full ${plan.highlighted
                                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                                        : 'bg-gray-700 text-gray-300'
                                        }`}>
                                        {plan.badge}
                                    </span>
                                </div>
                            )}

                            {/* Plan Header */}
                            <div className="text-center mb-8 mt-2">
                                {/* Icon */}
                                {plan.icon && (
                                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${plan.highlighted
                                        ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400'
                                        : 'bg-gray-700/50 text-gray-400'
                                        }`}>
                                        {plan.icon}
                                    </div>
                                )}

                                {/* Plan Name */}
                                <h3 className="text-3xl font-bold text-white mb-2">{plan.name}</h3>

                                {/* Description */}
                                <p className="text-gray-400 text-sm mb-6">{plan.description}</p>

                                {/* Price */}
                                <div className="mb-6">
                                    <div className="flex items-baseline justify-center gap-2">
                                        <span className="text-6xl font-bold text-white">
                                            {plan.price}
                                        </span>
                                        {plan.period && (
                                            <span className="text-gray-400 text-lg">{plan.period}</span>
                                        )}
                                    </div>
                                    {plan.highlighted && (
                                        <p className="text-green-400 text-sm font-medium mt-2">
                                            No credit card required
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Features List */}
                            <ul className="space-y-4 mb-8">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3">
                                        <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 ${plan.highlighted
                                            ? 'bg-blue-500/20'
                                            : 'bg-gray-700/50'
                                            }`}>
                                            <Check className={`w-3 h-3 ${plan.highlighted ? 'text-blue-400' : 'text-gray-400'
                                                }`} />
                                        </div>
                                        <span className="text-gray-300 leading-relaxed">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            {/* CTA Button */}
                            <Link
                                href={plan.ctaLink}
                                onClick={() => handlePlanClick(plan.name)}
                                className={`block w-full py-4 rounded-xl font-bold text-center transition-all duration-200 ${plan.highlighted
                                    ? 'gradient-button text-white shadow-lg hover:shadow-xl'
                                    : 'bg-gray-700 text-white hover:bg-gray-600'
                                    }`}
                            >
                                {plan.cta}
                            </Link>
                        </div>
                    ))}
                </div>

                {/* Bottom Note */}
                <div className="text-center mt-12">
                    <p className="text-gray-500 text-sm">
                        Elijha is free forever. Upgrade to Elisha anytime for advanced features.
                    </p>
                </div>
            </div>
        </section>
    );
}
