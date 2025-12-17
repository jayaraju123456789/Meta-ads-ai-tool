import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  name: string;
  password: string;
  googleId?: string;
  metaAccessToken?: string;
  metaRefreshToken?: string;
  defaultAdAccountId?: string;
  adAccounts: Array<{
    id: string;
    accountId: string;
    name?: string;
  }>;
  paid?: boolean;
  lastPayment?: {
    sessionId: string;
    amount: number;
    at: Date;
  };
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      select: false,
    },
    googleId: {
      type: String,
      sparse: true,
      index: true,
    },
    metaAccessToken: {
      type: String,
      select: false,
    },
    metaRefreshToken: {
      type: String,
      select: false,
    },
    defaultAdAccountId: String,
    adAccounts: [
      {
        id: String,
        accountId: String,
        name: String,
      },
    ],
    paid: {
      type: Boolean,
      default: false,
    },
    lastPayment: {
      sessionId: String,
      amount: Number,
      at: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, this.password);
  } catch {
    throw new Error('Password comparison failed');
  }
};

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);