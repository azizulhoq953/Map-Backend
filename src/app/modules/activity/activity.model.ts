import mongoose, { Schema, Document } from 'mongoose';
import { IChallenge } from './challange.model'; // Assuming Challenge is in the same directory

export interface IActivity extends Document {
  userId: mongoose.Schema.Types.ObjectId; 
  duration: number;
  distance?: number;
  calories: number;
  weather?: string;
  isGoal?: boolean;
  challengeId?: mongoose.Schema.Types.ObjectId; 
  location?: {
    type: string;
    coordinates: number[];
  };
  createdAt: Date;
}

const ActivitySchema: Schema<IActivity> = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  duration: { type: Number, required: true },
  distance: { type: Number, default: 0 },
  calories: { type: Number, required: true },
  weather: { type: String },
  isGoal: { type: Boolean, default: false },
  challengeId: { type: Schema.Types.ObjectId, ref: 'Challenge' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  },
 

}, { timestamps: true });

ActivitySchema.index({ location: '2dsphere' });

export const Activity = mongoose.model<IActivity>('Activity', ActivitySchema);
