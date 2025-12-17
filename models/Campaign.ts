import mongoose, { Document, Schema } from 'mongoose';

export interface ICampaign extends Document {
  userId: string;
  metaCampaignId: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  objective: string;
  dailyBudget: number;
  duration: number;
  startDate: Date;
  endDate: Date;
  targeting: {
    locations?: string[];
    ageMin?: number;
    ageMax?: number;
    interests?: string[];
    gender?: string;
  };
  adSets: string[];
  creatives: string[];
  metrics: {
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    cpc: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const CampaignSchema = new Schema<ICampaign>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    metaCampaignId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'PAUSED', 'ARCHIVED'],
      default: 'PAUSED',
    },
    objective: String,
    dailyBudget: Number,
    duration: Number,
    startDate: Date,
    endDate: Date,
    targeting: {
      locations: [String],
      ageMin: Number,
      ageMax: Number,
      interests: [String],
      gender: String,
    },
    adSets: [String],
    creatives: [String],
    metrics: {
      spend: { type: Number, default: 0 },
      impressions: { type: Number, default: 0 },
      clicks: { type: Number, default: 0 },
      conversions: { type: Number, default: 0 },
      ctr: { type: Number, default: 0 },
      cpc: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Campaign || mongoose.model<ICampaign>('Campaign', CampaignSchema);
