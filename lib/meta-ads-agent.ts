import { OpenAI } from 'openai';

interface AgentMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AgentAction {
  type: 'get_campaigns' | 'pause_campaign' | 'resume_campaign' | 'update_budget' | 'get_insights' | 'none';
  campaignId?: string;
  budget?: number;
  reasoning: string;
}

export class MetaAdsAgent {
  private readonly openai: OpenAI;
  private conversationHistory: AgentMessage[] = [];
  private readonly systemPrompt: string;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.systemPrompt = `You are an expert Meta Ads AI Assistant. Your role is to help users optimize their Meta Ads campaigns.

You have access to the following actions:
1. View all campaigns and their performance metrics
2. Pause campaigns
3. Resume campaigns
4. Update campaign budgets
5. Get detailed insights about campaign performance

When a user asks you to perform an action, respond with a JSON object containing:
- type: the action to perform (get_campaigns, pause_campaign, resume_campaign, update_budget, get_insights, none)
- campaignId: the campaign ID if relevant
- budget: the new budget amount if updating budget
- reasoning: your reasoning for this action

Always explain your recommendations in conversational language.
Help users understand their ad performance and suggest optimizations based on data.`;
  }

  async chat(userMessage: string, metaAdsData?: any): Promise<{ response: string; action: AgentAction | null }> {
    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: userMessage,
    });

    // Prepare context from Meta Ads data if available
    let contextMessage = '';
    if (metaAdsData) {
      contextMessage = `\n\nCurrent Meta Ads Context:\n${JSON.stringify(metaAdsData, null, 2)}`;
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: this.systemPrompt + contextMessage,
          },
          ...this.conversationHistory.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      const assistantMessage =
        response.choices[0].message.content || 'I could not generate a response.';

      // Try to extract action from response
      let action: AgentAction | null = null;
      try {
        // Look for JSON in the response
        const jsonMatch = assistantMessage.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          action = {
            type: parsed.type || 'none',
            campaignId: parsed.campaignId,
            budget: parsed.budget,
            reasoning: parsed.reasoning || 'No reasoning provided',
          };
        }
      } catch {
        // No action found, that's okay
      }

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: assistantMessage,
      });

      // Keep conversation history manageable
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      // Remove JSON from response for display
      const cleanResponse = assistantMessage.replaceAll(/\{[\s\S]*\}/g, '').trim();

      return {
        response: cleanResponse || assistantMessage,
        action,
      };
    } catch (error) {
      console.error('Error in agent chat:', error);
      throw error;
    }
  }

  clearHistory(): void {
    this.conversationHistory = [];
  }

  getHistory(): AgentMessage[] {
    return [...this.conversationHistory];
  }
}
