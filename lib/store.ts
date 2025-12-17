import { create, SetState } from 'zustand';

export interface Campaign {
  id: string;
  name: string;
  status: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface MetaAdsStore {
  // Auth & Connection
  isConnected: boolean;
  accessToken: string | null;
  adAccountId: string | null;

  // Campaigns
  campaigns: Campaign[];
  selectedCampaignId: string | null;
  loadingCampaigns: boolean;

  // Chat
  chatMessages: ChatMessage[];
  isChatLoading: boolean;

  // Analytics
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;

  // Actions
  setConnection: (isConnected: boolean, token: string, accountId: string) => void;
  setIsConnected: (isConnected: boolean) => void;
  setCampaigns: (campaigns: Campaign[]) => void;
  setLoadingCampaigns: (loading: boolean) => void;
  setSelectedCampaign: (campaignId: string | null) => void;
  addChatMessage: (message: ChatMessage) => void;
  setChatLoading: (loading: boolean) => void;
  clearChatMessages: () => void;
  updateCampaign: (campaignId: string, updates: Partial<Campaign>) => void;
  disconnect: () => void;
}

export const useMetaAdsStore = create<MetaAdsStore>((set: SetState<MetaAdsStore>) => ({
  // Initial state
  isConnected: false,
  accessToken: null,
  adAccountId: null,
  campaigns: [],
  selectedCampaignId: null,
  loadingCampaigns: false,
  chatMessages: [],
  isChatLoading: false,
  totalSpend: 0,
  totalImpressions: 0,
  totalClicks: 0,
  totalConversions: 0,

  // Actions
  setConnection: (isConnected: boolean, token: string, accountId: string) =>
    set({ isConnected, accessToken: token, adAccountId: accountId }),

  setIsConnected: (isConnected: boolean) => set({ isConnected }),

  setCampaigns: (campaigns: Campaign[]) => {
    set({ campaigns });
    // Calculate totals
    const totals = campaigns.reduce(
      (acc: any, campaign: Campaign) => ({
        totalSpend: acc.totalSpend + campaign.spent,
        totalImpressions: acc.totalImpressions + campaign.impressions,
        totalClicks: acc.totalClicks + campaign.clicks,
        totalConversions: acc.totalConversions + campaign.conversions,
      }),
      { totalSpend: 0, totalImpressions: 0, totalClicks: 0, totalConversions: 0 }
    );
    set(totals);
  },

  setLoadingCampaigns: (loading: boolean) => set({ loadingCampaigns: loading }),

  setSelectedCampaign: (campaignId: string | null) => set({ selectedCampaignId: campaignId }),

  addChatMessage: (message: ChatMessage) =>
    set((state: MetaAdsStore) => ({
      chatMessages: [...state.chatMessages, message],
    })),

  setChatLoading: (loading: boolean) => set({ isChatLoading: loading }),

  clearChatMessages: () => set({ chatMessages: [] }),

  updateCampaign: (campaignId: string, updates: Partial<Campaign>) =>
    set((state: MetaAdsStore) => ({
      campaigns: state.campaigns.map((c: Campaign) =>
        c.id === campaignId ? { ...c, ...updates } : c
      ),
    })),

  disconnect: () =>
    set({
      isConnected: false,
      accessToken: null,
      adAccountId: null,
      campaigns: [],
      selectedCampaignId: null,
      chatMessages: [],
    }),
}));
