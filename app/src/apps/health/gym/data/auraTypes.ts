/** Types adapted from the user-provided auragym.zip on 2026-07-18. */
export type MuscleGroup = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'fullbody';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type Equipment = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'kettlebell' | 'bands';

export interface Exercise {
  id: string;
  name: string;
  germanName: string;
  muscleGroup: MuscleGroup;
  difficulty: Difficulty;
  equipment: Equipment;
  caloriesBurned: number; // per 10 mins
  description: string;
  germanDescription: string;
  steps: string[];
  germanSteps: string[];
  tips: string[];
  germanTips: string[];
  secondaryMuscles?: string[];
  animationType: 'push' | 'pull' | 'squat' | 'hinge' | 'press' | 'curl' | 'crunch' | 'plank' | 'raise' | 'lunges';
}

export interface UserStats {
  completedWorkouts: number;
  totalMinutes: number;
  totalCalories: number;
  streak: number;
  history: {
    date: string;
    workoutId: string;
    workoutName: string;
    duration: number;
    calories: number;
  }[];
  bookmarkedIds: string[];
}

export type ThemePreset = 'cyberpunk' | 'amber' | 'crimson' | 'ocean' | 'amethyst';

export interface AppTheme {
  id: ThemePreset;
  name: string;
  germanName: string;
  primary: string; // Tailwind hex or class base
  secondary: string;
  accent: string;
  glowColor: string;
  background: {
    dark: string;
    light: string;
  };
  cardBg: {
    dark: string;
    light: string;
  };
}
