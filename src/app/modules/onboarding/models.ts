import { Schema, model } from 'mongoose';
import   { OnboardingData } from './interface';


const onboardingSchema = new Schema<OnboardingData>({
userId: { type: String, required: false, ref: 'User' },
  birthday: { type: String, required: false },
  occupation: { type: String, required: false },
  gender: { type: String, required: false },
  weight: { type: Number, required: false },
  height: { type: Number, required: false },
  ruckingAbility:[{ type: String, required: false }],
  goal: [{ type: String, required: false }],
daysOfWeek: { type: [String], required: false, default: [] },
equipment: { type: [String], required: false, default: [] },
});


export const Boarding = model<OnboardingData>('Boarding', onboardingSchema);
