import axios, { AxiosInstance } from 'axios';

interface MetaAdsConfig {
  accessToken: string;
  adAccountId: string;
}

interface Campaign {
  id: string;
  name: string;
  status: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
}

interface CampaignInsights {
  impressions: number;
  clicks: number;
  spend: number;
  actions: Array<{ action_type: string; value: number }>;
}

export class MetaAdsClient {
  private readonly client: AxiosInstance;
  private readonly config: MetaAdsConfig;

  constructor(config: MetaAdsConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: 'https://graph.instagram.com/v18.0',
      params: {
        access_token: config.accessToken,
      },
    });
  }

  async getCampaigns(): Promise<Campaign[]> {
    try {
      const response = await this.client.get(
        `/act_${this.config.adAccountId}/campaigns`,
        {
          params: {
            fields: 'id,name,status,daily_budget,lifetime_budget',
          },
        }
      );

      // Fetch detailed metrics for each campaign
      const campaignsWithMetrics = await Promise.all(
        response.data.data.map(async (campaign: any) => {
          const insights = await this.getCampaignInsights(campaign.id);
          return {
            id: campaign.id,
            name: campaign.name,
            status: campaign.status,
            budget: campaign.daily_budget || campaign.lifetime_budget || 0,
            spent: insights.spend || 0,
            impressions: insights.impressions || 0,
            clicks: insights.clicks || 0,
            conversions:
              insights.actions?.find((a: any) => a.action_type === 'purchase')?.value || 0,
          };
        })
      );

      return campaignsWithMetrics;
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      throw error;
    }
  }

  async getCampaignInsights(campaignId: string): Promise<CampaignInsights> {
    try {
      const response = await this.client.get(`/${campaignId}/insights`, {
        params: {
          fields: 'impressions,clicks,spend,actions',
          date_preset: 'last_30d',
        },
      });

      if (response.data.data && response.data.data.length > 0) {
        return response.data.data[0];
      }
      return { impressions: 0, clicks: 0, spend: 0, actions: [] };
    } catch (error) {
      console.error('Error fetching campaign insights:', error);
      return { impressions: 0, clicks: 0, spend: 0, actions: [] };
    }
  }

  async updateCampaignBudget(campaignId: string, dailyBudget: number): Promise<boolean> {
    try {
      await this.client.post(`/${campaignId}`, {
        daily_budget: dailyBudget,
      });
      return true;
    } catch (error) {
      console.error('Error updating campaign budget:', error);
      throw error;
    }
  }

  async pauseCampaign(campaignId: string): Promise<boolean> {
    try {
      await this.client.post(`/${campaignId}`, {
        status: 'PAUSED',
      });
      return true;
    } catch (error) {
      console.error('Error pausing campaign:', error);
      throw error;
    }
  }

  async resumeCampaign(campaignId: string): Promise<boolean> {
    try {
      await this.client.post(`/${campaignId}`, {
        status: 'ACTIVE',
      });
      return true;
    } catch (error) {
      console.error('Error resuming campaign:', error);
      throw error;
    }
  }

  async getAccountInsights() {
    try {
      const response = await this.client.get(
        `/act_${this.config.adAccountId}/insights`,
        {
          params: {
            fields: 'impressions,clicks,spend,actions',
            date_preset: 'last_30d',
          },
        }
      );

      if (response.data.data && response.data.data.length > 0) {
        return response.data.data[0];
      }
      return null;
    } catch (error) {
      console.error('Error fetching account insights:', error);
      return null;
    }
  }
}
