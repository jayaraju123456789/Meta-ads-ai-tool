'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/useAuth';
import { useMetaAdsStore } from '@/lib/store';
import CampaignList from '@/components/CampaignList';
import Analytics from '@/components/Analytics';
import AuthModal from '@/components/AuthModal';
import ConnectFacebookModal from '@/components/ConnectFacebookModal';
import AIInsightCard from '@/components/AIInsightCard';
import api from '@/lib/api';
import { Sparkles, LogOut, Plus, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { user, isLoading: authLoading, logout, isMetaConnected, connectMeta } = useAuth();
  const { campaigns, loadingCampaigns, setLoadingCampaigns, setCampaigns, setIsConnected } =
    useMetaAdsStore();
  const [error, setError] = useState<string | null>(null);
  const [processingOAuth, setProcessingOAuth] = useState(false);

  const fetchCampaigns = useCallback(async () => {
    try {
      setLoadingCampaigns(true);
      setError(null);

      const response = await api.get('/campaigns/');
      setCampaigns(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('Error fetching campaigns:', err);
    } finally {
      setLoadingCampaigns(false);
    }
  }, [setLoadingCampaigns, setCampaigns]);

  // Sync Meta connection status with Zustand store
  useEffect(() => {
    setIsConnected(isMetaConnected);
  }, [isMetaConnected, setIsConnected]);

  // Handle OAuth callback
  useEffect(() => {
    const handleOAuthCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('meta_code');
      const redirectUri = urlParams.get('meta_redirect_uri');
      const oauthError = urlParams.get('error');

      if (oauthError) {
        setError(decodeURIComponent(oauthError));
        // Clean up URL
        window.history.replaceState({}, '', '/dashboard');
        return;
      }

      if (code && redirectUri && !processingOAuth) {
        setProcessingOAuth(true);
        try {
          await connectMeta(code, redirectUri);
          // Clean up URL
          window.history.replaceState({}, '', '/dashboard');
        } catch (err) {
          console.error('Failed to connect Meta account:', err);
          setError('Failed to connect Facebook account. Please try again.');
        } finally {
          setProcessingOAuth(false);
        }
      }
    };

    if (user && !authLoading) {
      handleOAuthCallback();
    }
  }, [user, authLoading, connectMeta, processingOAuth]);

  useEffect(() => {
    if (authLoading) return;

    if (user && isMetaConnected) {
      fetchCampaigns();
    }
  }, [user, isMetaConnected, authLoading, fetchCampaigns]);

  // Mock AI insights (in production, these would come from the backend)
  const mockInsights = [
    {
      title: 'Optimize Budget Allocation',
      description: 'Campaign "Summer Sale" is performing 45% better than average. Consider increasing budget by $500/day.',
      priority: 'high' as const,
      impact: '+$2,500 estimated revenue',
      category: 'optimization' as const,
    },
    {
      title: 'Pause Underperforming Ad Set',
      description: 'Ad set "Audience A" has a CPA 3x higher than your target. Recommend pausing to reduce wasted spend.',
      priority: 'medium' as const,
      impact: 'Save $350/day',
      category: 'warning' as const,
    },
    {
      title: 'New Audience Opportunity',
      description: 'Lookalike audience based on recent converters shows 2.5x higher CTR in test campaigns.',
      priority: 'low' as const,
      impact: '+15% conversion rate',
      category: 'opportunity' as const,
    },
  ];

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen dark-bg-gradient">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-300 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // State A: Unauthenticated - Show Auth Modal over blurred dashboard
  if (!user) {
    return (
      <div className="min-h-screen dark-bg-gradient relative">
        {/* Blurred Dashboard Background */}
        <div className="filter blur-sm opacity-30 pointer-events-none">
          <header className="bg-gray-800/50 border-b border-gray-700 py-4 px-6">
            <div className="max-w-7xl mx-auto">
              <h1 className="text-2xl font-bold text-white">Meta Ads AI</h1>
            </div>
          </header>
          <div className="max-w-7xl mx-auto p-6">
            <div className="grid grid-cols-4 gap-4 mb-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="dark-card h-32"></div>
              ))}
            </div>
          </div>
        </div>

        {/* Auth Modal */}
        <AuthModal />
      </div>
    );
  }

  // State B: Authenticated but not connected - Show Connect Facebook Modal
  if (!isMetaConnected) {
    return (
      <div className="min-h-screen dark-bg-gradient">
        {/* Header */}
        <header className="bg-gray-800/50 backdrop-blur-lg border-b border-gray-700">
          <div className="max-w-7xl mx-auto py-4 px-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-blue-500" />
                Meta Ads AI
              </h1>
              <button
                onClick={logout}
                className="px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg hover:bg-gray-600 transition font-medium flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Connect Facebook Modal */}
        <ConnectFacebookModal />
      </div>
    );
  }

  // State C: Authenticated and Connected - Show Full Dashboard
  return (
    <div className="min-h-screen dark-bg-gradient">
      {/* Header */}
      <header className="bg-gray-800/80 backdrop-blur-lg border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto py-4 px-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-blue-500" />
                Meta Ads AI
              </h1>
              <p className="text-sm text-gray-400 mt-1">Welcome back, {user.full_name}</p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/campaigns/new"
                className="px-4 py-2 gradient-button text-white rounded-lg font-medium flex items-center gap-2 shadow-md hover:shadow-lg"
              >
                <Plus className="w-4 h-4" />
                New Campaign
              </Link>
              <button
                onClick={logout}
                className="px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg hover:bg-gray-600 transition font-medium flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-6 space-y-8">
        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-900/20 border-l-4 border-red-500 rounded-lg">
            <div className="flex items-center justify-between">
              <p className="text-red-300">{error}</p>
              <button
                onClick={fetchCampaigns}
                className="text-red-300 underline hover:text-red-200 font-medium"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* AI Insights Section */}
        <section className="animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-blue-500" />
                AI Insights & Recommendations
              </h2>
              <p className="text-gray-400 mt-1">Powered by advanced machine learning</p>
            </div>
            <button className="px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg hover:bg-gray-600 transition font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {mockInsights.map((insight, index) => (
              <div key={index} className="animate-slide-in" style={{ animationDelay: `${index * 100}ms` }}>
                <AIInsightCard
                  {...insight}
                  onApply={() => console.log('Apply:', insight.title)}
                  onDismiss={() => console.log('Dismiss:', insight.title)}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Performance Overview */}
        <section className="animate-fade-in">
          <h2 className="text-2xl font-bold text-white mb-6">Performance Overview</h2>
          <Analytics campaigns={campaigns} />
        </section>

        {/* Campaigns Section */}
        <section className="animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Active Campaigns</h2>
            <Link
              href="/campaigns/new"
              className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create New
            </Link>
          </div>
          <CampaignList
            campaigns={campaigns}
            loading={loadingCampaigns}
            onRefresh={fetchCampaigns}
          />
        </section>
      </main>
    </div>
  );
}
