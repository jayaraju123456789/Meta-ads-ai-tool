/**
 * Ad creative generation functions
 * Supports both rule-based templates and AI-powered generation (OpenAI)
 */

export type AdObjective = 'OUTCOME_TRAFFIC' | 'OUTCOME_LEADS' | 'OUTCOME_SALES' | 'MESSAGES';
export type BrandTone = 'sale' | 'premium' | 'casual';
export type AdFormat = 'single_image' | 'video' | 'carousel' | 'click_to_whatsapp';

export interface CreativeInput {
  objective: AdObjective;
  interests: string[];
  businessCategory?: string;
  tone: BrandTone;
  format: AdFormat;
  whatsappNumber?: string;
}

export interface GeneratedCreative {
  primaryText: string;
  headline: string;
  description: string;
  imageUrl?: string;
  callToActionText?: string;
}

/**
 * Rule-based creative templates
 * Used for MVP - no API costs
 */
const templates: Record<string, Record<BrandTone, string>> = {
  OUTCOME_TRAFFIC: {
    sale: 'Limited time offer! Get {interest} at amazing prices. Click now for exclusive deals.',
    premium: 'Discover premium {interest} experiences. Join thousands of satisfied customers.',
    casual:
      'Your next favorite {interest} awaits. Tap to explore amazing products and services.',
  },
  OUTCOME_LEADS: {
    sale:
      'Get a free {interest} consultation today! Limited spots available. Book your slot now.',
    premium: 'Ready to elevate your {interest} game? Get expert guidance from top professionals.',
    casual:
      "Let's talk about your {interest} needs. Join our community of like-minded people.",
  },
  OUTCOME_SALES: {
    sale:
      'Shop now and save big on {interest}! Use code SAVE20 for 20% off your first purchase.',
    premium: 'Invest in quality {interest} that lasts. Premium collection now available.',
    casual:
      'Your favorite {interest} products are restocked! Get them before they run out again.',
  },
  MESSAGES: {
    sale: 'Chat with us for {interest} deals and questions! Quick responses guaranteed.',
    premium: 'Message our experts about {interest}. Personalized recommendations await.',
    casual: 'Hey! Want to chat about {interest}? Hit us up on WhatsApp right now.',
  },
};

/**
 * Generate ad copy using rule-based templates
 * Fast, free, deterministic
 */
export function generateCreativeFromTemplate(input: CreativeInput): GeneratedCreative {
  const primaryInterest = input.interests[0] || 'our products';

  // Get template based on objective
  const objectiveTemplates = templates[input.objective] || templates.OUTCOME_TRAFFIC;
  const template = objectiveTemplates[input.tone];

  // Replace placeholder
  const primaryText = template.replaceAll('{interest}', primaryInterest);

  // Create headline from tone
  let headline = '';
  switch (input.tone) {
    case 'sale':
      headline = `Special ${primaryInterest} Offer! 🎉`;
      break;
    case 'premium':
      headline = `Premium ${primaryInterest} Collection`;
      break;
    case 'casual':
      headline = `Discover ${primaryInterest}`;
      break;
  }

  // Create description
  let description = '';
  switch (input.objective) {
    case 'OUTCOME_TRAFFIC':
      description = 'Explore our collection';
      break;
    case 'OUTCOME_LEADS':
      description = 'Get free consultation';
      break;
    case 'OUTCOME_SALES':
      description = 'Shop now & save';
      break;
    case 'MESSAGES':
      description = 'Message us today';
      break;
  }

  // Call to action based on format
  let callToActionText = 'Learn More';
  if (input.format === 'click_to_whatsapp') {
    callToActionText = 'Chat on WhatsApp';
  } else if (input.objective === 'OUTCOME_SALES') {
    callToActionText = 'Shop Now';
  } else if (input.objective === 'OUTCOME_LEADS') {
    callToActionText = 'Get Free Offer';
  }

  return {
    primaryText,
    headline,
    description,
    callToActionText,
  };
}

/**
 * Generate ad copy using OpenAI GPT-4
 * More creative but costs money (optional premium feature)
 */
export async function generateCreativeFromAI(input: CreativeInput): Promise<GeneratedCreative> {
  if (!process.env.OPENAI_API_KEY) {
    // Fall back to templates if OpenAI not configured
    return generateCreativeFromTemplate(input);
  }

  try {
    const prompt = `
Generate professional ad copy for the following:
- Objective: ${input.objective}
- Interests: ${input.interests.join(', ')}
- Business Category: ${input.businessCategory || 'General'}
- Brand Tone: ${input.tone}
- Format: ${input.format}

Return ONLY valid JSON (no markdown, no extra text) with this exact structure:
{
  "primaryText": "Main ad copy (max 125 characters)",
  "headline": "Bold headline (max 40 characters)",
  "description": "Supporting text (max 30 characters)",
  "callToActionText": "CTA button text"
}

Make it compelling and click-worthy!
    `;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.8,
      }),
    });

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No content from OpenAI');
    }

    // Parse JSON from response
    const creative = JSON.parse(content);
    return {
      primaryText: creative.primaryText || '',
      headline: creative.headline || '',
      description: creative.description || '',
      callToActionText: creative.callToActionText || 'Learn More',
    };
  } catch (error) {
    console.error('OpenAI generation failed:', error);
    // Fall back to templates
    return generateCreativeFromTemplate(input);
  }
}

/**
 * Generate creative based on user preference (AI or template)
 */
export async function generateCreative(
  input: CreativeInput,
  useAI: boolean = false
): Promise<GeneratedCreative> {
  if (useAI && process.env.OPENAI_API_KEY) {
    return generateCreativeFromAI(input);
  }
  return generateCreativeFromTemplate(input);
}

/**
 * Generate WhatsApp Click-to-Chat creative object
 */
export function generateWhatsAppCreative(
  input: CreativeInput,
  whatsappNumber: string
): {
  primaryText: string;
  headline: string;
  description: string;
  whatsappLink: string;
  callToActionText: string;
} {
  const creative = generateCreativeFromTemplate(input);

  return {
    ...creative,
    whatsappLink: `https://wa.me/${whatsappNumber.replaceAll(/\D/g, '')}`,
    callToActionText: 'Chat on WhatsApp',
  };
}

/**
 * Validate creative lengths for Meta API
 */
export function validateCreativeLengths(creative: GeneratedCreative): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (creative.primaryText.length > 125) {
    errors.push(`Primary text too long (${creative.primaryText.length}/125 chars)`);
  }
  if (creative.headline.length > 40) {
    errors.push(`Headline too long (${creative.headline.length}/40 chars)`);
  }
  if (creative.description.length > 30) {
    errors.push(`Description too long (${creative.description.length}/30 chars)`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
