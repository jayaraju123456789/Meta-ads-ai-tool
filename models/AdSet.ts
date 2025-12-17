import mongoose, { Document, Schema } from 'mongoose';

export interface IAdSet extends Document {
  userId: string;
  campaignId: string;
  metaAdSetId: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  dailyBudget: number;
  targeting: Record<string, unknown>;
  optimizationGoal: string;
  creatives: string[];
  metrics: {
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const AdSetSchema = new Schema<IAdSet>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    campaignId: {
      type: String,
      required: true,
      index: true,
    },
    metaAdSetId: {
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
    dailyBudget: Number,
    targeting: Schema.Types.Mixed,
    optimizationGoal: String,
    creatives: [String],
    metrics: {
      spend: { type: Number, default: 0 },
      impressions: { type: Number, default: 0 },
      clicks: { type: Number, default: 0 },
      conversions: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.AdSet || mongoose.model<IAdSet>('AdSet', AdSetSchema);
