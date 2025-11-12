import mongoose, { Schema, Document } from 'mongoose';

export interface IChallenge extends Document {
  userId: string;
  name: string;
  targetDuration: number; 
  targetDistance: number; 
  targetCalories: number;
  targetWeather: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChallengeSchema: Schema<IChallenge> = new Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  targetDuration: { type: Number, required: true },
  targetDistance: { type: Number, required: true },
  targetCalories: { type: Number, required: true },
  targetWeather: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true }); 


export const Challenge = mongoose.model<IChallenge>('Challenge', ChallengeSchema);
