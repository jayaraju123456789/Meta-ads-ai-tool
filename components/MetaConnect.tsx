"use client";
import { useState } from 'react';
import api from '@/lib/api';
import { useMetaAdsStore } from '@/lib/store';

export default function MetaConnect() {
  const [isLoading, setIsLoading] = useState(false);
  const { setIsConnected } = useMetaAdsStore();

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      // 1. Redirect to Meta OAuth
      // For now, we'll simulate the flow since we don't have a real app ID
      const appId = "YOUR_APP_ID"; // Should come from env
      const redirectUri = "http://localhost:3000/api/auth/callback/meta";
      const scope = "ads_management,ads_read";

      // In a real app:
      // window.location.href = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}`;

      // Simulating the callback for now
      const mockCode = "mock_auth_code";

      const response = await api.post('/meta/connect', {
        code: mockCode,
        redirect_uri: redirectUri
      });

      if (response.data.status === 'success') {
        setIsConnected(true);
      }
    } catch (error) {
      console.error('Failed to connect Meta account:', error);
      alert('Failed to connect Meta account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-md max-w-md mx-auto mt-10">
      <h2 className="text-2xl font-bold mb-4">Connect Meta Ads</h2>
      <p className="text-gray-600 mb-6 text-center">
        Connect your Meta Ad Account to start automating your campaigns.
      </p>
      <button
        onClick={handleConnect}
        disabled={isLoading}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
      >
        {isLoading ? 'Connecting...' : 'Connect Meta Account'}
      </button>
    </div>
  );
}
