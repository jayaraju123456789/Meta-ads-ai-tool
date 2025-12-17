'use client';

import React, { useState } from 'react';
import { Campaign } from '@/lib/store';
import api from '@/lib/api';

interface CampaignListProps {
  readonly campaigns: Campaign[];
  readonly loading: boolean;
  readonly onRefresh: () => void;
}

export default function CampaignList({ campaigns, loading, onRefresh }: Readonly<CampaignListProps>) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleCampaignAction = async (
    campaignId: string,
    action: 'pause' | 'resume' | 'update_budget',
    budget?: number
  ) => {
    try {
      setActionLoading(campaignId);

      await api.post(`/campaigns/${campaignId}`, {
        action,
        budget
      });

      onRefresh();
    } catch (error) {
      console.error('Error updating campaign:', error);
      alert('Failed to update campaign');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading campaigns...</p>
        </div>
      </div>
    );
  }

  if (campaigns.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-600 text-lg">No campaigns found. Connect your Meta Ads account first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Your Campaigns</h2>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {campaigns.map((campaign) => {
          const pauseResumeLabel =
            campaign.status === 'ACTIVE' ? 'Pause Campaign' : 'Resume Campaign';
          const buttonLabel =
            actionLoading === campaign.id ? 'Processing...' : pauseResumeLabel;

          return (
            <div key={campaign.id} className="bg-white rounded-lg shadow hover:shadow-lg transition">
              <button
                className="w-full text-left p-6 hover:bg-gray-50 transition"
                onClick={() => setSelectedId(selectedId === campaign.id ? null : campaign.id)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900">{campaign.name}</h3>
                    <p
                      className={`text-sm font-medium mt-1 ${campaign.status === 'ACTIVE' ? 'text-green-600' : 'text-red-600'
                        }`}
                    >
                      {campaign.status}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">${campaign.spent.toFixed(2)}</p>
                    <p className="text-sm text-gray-600">Budget: ${campaign.budget}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-4">
                  <div>
                    <p className="text-gray-600 text-sm">Impressions</p>
                    <p className="font-semibold">{campaign.impressions.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Clicks</p>
                    <p className="font-semibold">{campaign.clicks.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Conversions</p>
                    <p className="font-semibold">{campaign.conversions.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">CTR</p>
                    <p className="font-semibold">
                      {campaign.impressions > 0
                        ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2)
                        : '0.00'}
                      %
                    </p>
                  </div>
                </div>
              </button>

              {selectedId === campaign.id && (
                <div className="border-t border-gray-200 p-6 bg-gray-50">
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        handleCampaignAction(
                          campaign.id,
                          campaign.status === 'ACTIVE' ? 'pause' : 'resume'
                        )
                      }
                      disabled={actionLoading === campaign.id}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium transition ${campaign.status === 'ACTIVE'
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                        } disabled:opacity-50`}
                    >
                      {buttonLabel}
                    </button>
                    <button
                      onClick={() =>
                        handleCampaignAction(campaign.id, 'update_budget', campaign.budget * 1.1)
                      }
                      disabled={actionLoading === campaign.id}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium transition"
                    >
                      {actionLoading === campaign.id ? 'Processing...' : 'Increase Budget +10%'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
