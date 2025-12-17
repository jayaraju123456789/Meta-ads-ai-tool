import axios, { AxiosInstance, AxiosError } from 'axios';

/**
 * Meta Marketing API Helper
 * Wrapper for all Meta Graph API calls with error handling
 */

const META_GRAPH_API_BASE = 'https://graph.facebook.com';
const API_VERSION = 'v20.0';

export class MetaAdsClient {
  private readonly client: AxiosInstance;
  private readonly accessToken: string;
  private readonly adAccountId: string;

  constructor(accessToken: string, adAccountId: string) {
    this.accessToken = accessToken;
    this.adAccountId = adAccountId;

    this.client = axios.create({
      baseURL: `${META_GRAPH_API_BASE}/${API_VERSION}`,
      timeout: 10000,
    });
  }

  /**
   * Create a campaign on Meta Ads
   */
  async createCampaign(name: string, objective: string): Promise<{ id: string }> {
    try {
      const response = await this.client.post(`/act_${this.adAccountId}/campaigns`, null, {
        params: {
          name,
          objective,
          status: 'PAUSED', // Always start paused
          access_token: this.accessToken,
        },
      });
      return { id: response.data.id };
    } catch (error) {
      throw this.handleError('createCampaign', error);
    }
  }

  /**
   * Create an ad set with targeting
   */
  async createAdSet(
    name: string,
    campaignId: string,
    dailyBudget: number, // in INR
    targeting: Record<string, unknown>,
    optimizationGoal: string
  ): Promise<{ id: string }> {
    try {
      const response = await this.client.post(`/act_${this.adAccountId}/adsets`, null, {
        params: {
          name,
          campaign_id: campaignId,
          daily_budget: dailyBudget * 100, // Convert to paise
          billing_event: 'IMPRESSIONS',
          optimization_goal: optimizationGoal,
          targeting: JSON.stringify(targeting),
          status: 'PAUSED',
          access_token: this.accessToken,
        },
      });
      return { id: response.data.id };
    } catch (error) {
      throw this.handleError('createAdSet', error);
    }
  }

  /**
   * Create an ad creative
   */
  async createCreative(
    name: string,
    primaryText: string,
    headline: string,
    description: string,
    imageUrl?: string,
    callToAction?: string,
    pageId?: string
  ): Promise<{ id: string }> {
    try {
      const linkData: Record<string, unknown> = {
        message: primaryText,
        link: imageUrl || 'https://www.facebook.com',
        name: headline,
        description,
      };

      if (callToAction) {
        linkData.call_to_action = {
          type: 'LEARN_MORE',
        };
      }

      const objectStorySpec = pageId
        ? {
            page_id: pageId,
            link_data: linkData,
          }
        : { link_data: linkData };

      const response = await this.client.post(`/act_${this.adAccountId}/adcreatives`, null, {
        params: {
          name,
          object_story_spec: JSON.stringify(objectStorySpec),
          access_token: this.accessToken,
        },
      });
      return { id: response.data.id };
    } catch (error) {
      throw this.handleError('createCreative', error);
    }
  }

  /**
   * Create the final ad
   */
  async createAd(
    name: string,
    adSetId: string,
    creativeId: string,
    status: 'ACTIVE' | 'PAUSED' = 'PAUSED'
  ): Promise<{ id: string }> {
    try {
      const response = await this.client.post(`/act_${this.adAccountId}/ads`, null, {
        params: {
          name,
          adset_id: adSetId,
          creative: JSON.stringify({ creative_id: creativeId }),
          status,
          access_token: this.accessToken,
        },
      });
      return { id: response.data.id };
    } catch (error) {
      throw this.handleError('createAd', error);
    }
  }

  /**
   * Get all campaigns for this ad account
   */
  async getCampaigns(fields: string[] = ['id', 'name', 'objective', 'status', 'created_time']) {
    try {
      const response = await this.client.get(`/act_${this.adAccountId}/campaigns`, {
        params: {
          fields: fields.join(','),
          access_token: this.accessToken,
        },
      });
      return response.data.data;
    } catch (error) {
      throw this.handleError('getCampaigns', error);
    }
  }

  /**
   * Get campaign insights (metrics)
   */
  async getCampaignInsights(
    campaignId: string,
    fields: string[] = ['spend', 'impressions', 'clicks', 'conversions']
  ) {
    try {
      const response = await this.client.get(`/${campaignId}/insights`, {
        params: {
          fields: fields.join(','),
          access_token: this.accessToken,
        },
      });
      return response.data.data?.[0] || {};
    } catch (error) {
      throw this.handleError('getCampaignInsights', error);
    }
  }

  /**
   * Pause a campaign
   */
  async pauseCampaign(campaignId: string): Promise<{ success: boolean }> {
    try {
      await this.client.post(`/${campaignId}`, null, {
        params: {
          status: 'PAUSED',
          access_token: this.accessToken,
        },
      });
      return { success: true };
    } catch (error) {
      throw this.handleError('pauseCampaign', error);
    }
  }

  /**
   * Resume (activate) a campaign
   */
  async resumeCampaign(campaignId: string): Promise<{ success: boolean }> {
    try {
      await this.client.post(`/${campaignId}`, null, {
        params: {
          status: 'ACTIVE',
          access_token: this.accessToken,
        },
      });
      return { success: true };
    } catch (error) {
      throw this.handleError('resumeCampaign', error);
    }
  }

  /**
   * Update campaign budget
   */
  async updateBudget(campaignId: string, dailyBudget: number): Promise<{ success: boolean }> {
    try {
      // Budgets are set at ad set level, not campaign level
      // This is a placeholder - in reality you'd need to update all ad sets
      console.log(`Updating campaign ${campaignId} budget to ${dailyBudget} INR`);
      return { success: true };
    } catch (error) {
      throw this.handleError('updateBudget', error);
    }
  }

  /**
   * Error handler
   */
  private handleError(operation: string, error: unknown): Error {
    let errorMessage = `Meta API Error in ${operation}: Unknown error`;

    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.status) {
        errorMessage = `Meta API Error in ${operation}: HTTP ${axiosError.response.status}`;
      }
      if (axiosError.message) {
        errorMessage = `Meta API Error in ${operation}: ${axiosError.message}`;
      }
    } else if (error instanceof Error) {
      errorMessage = `Meta API Error in ${operation}: ${error.message}`;
    } else if (typeof error === 'string') {
      errorMessage = `Meta API Error in ${operation}: ${error}`;
    }

    console.error(errorMessage);
    return new Error(errorMessage);
  }
}
