'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useMetaAdsStore } from '@/lib/store';

export default function NewCampaignPage() {
    const router = useRouter();
    const { adAccountId } = useMetaAdsStore();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        objective: 'OUTCOME_TRAFFIC',
        daily_budget: 2000, // cents
        status: 'PAUSED'
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await api.post('/campaigns/', {
                ...formData,
                ad_account_id: adAccountId || 'act_123456789' // Fallback for dev
            });

            router.push('/dashboard');
        } catch (error) {
            console.error('Failed to create campaign:', error);
            alert('Failed to create campaign');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="px-6 py-8">
                    <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
                        Create New Campaign
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Campaign Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="e.g., Summer Sale 2024"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Objective
                            </label>
                            <select
                                name="objective"
                                value={formData.objective}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="OUTCOME_TRAFFIC">Traffic</option>
                                <option value="OUTCOME_SALES">Sales</option>
                                <option value="OUTCOME_LEADS">Leads</option>
                                <option value="OUTCOME_AWARENESS">Awareness</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Daily Budget (USD)
                            </label>
                            <input
                                type="number"
                                name="daily_budget"
                                required
                                min="1"
                                value={formData.daily_budget / 100}
                                onChange={(e) => setFormData({ ...formData, daily_budget: parseFloat(e.target.value) * 100 })}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div className="flex items-center justify-between pt-4">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="text-sm text-gray-600 hover:text-gray-900"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                            >
                                {loading ? 'Creating...' : 'Create Campaign'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
