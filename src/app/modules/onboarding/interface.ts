export interface OnboardingData {
  userId?: string; 
  birthday?: string;
  occupation?: string;
  gender?: string;
  weight?: number;
  height?: number;
  ruckingAbility?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Elite';
  goal?: string;
  daysOfWeek?: string[];
  equipment?: string[];
}
