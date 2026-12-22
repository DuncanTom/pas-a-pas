export type StageId = 1 | 2 | 3;

export type TextSize = 'normal' | 'large' | 'xlarge';

export type PeriodId = 'matin' | 'midi' | 'soir' | 'journee';

export type CategoryId = 'hydratation' | 'alimentation' | 'mouvement' | 'repos';

export type MoodId = '' | 'bien' | 'moyen' | 'fatiguee';

export type TabId = 'today' | 'journey' | 'guide' | 'program';

export interface UserProfile {
  displayName: string;
  stage: StageId;
  waterGoal: number;
  textSize: TextSize;
}

export interface Habit {
  id: string;
  title: string;
  subtitle: string;
  period: PeriodId;
  category: CategoryId;
  active: boolean;
  sortOrder: number;
  isCustom: boolean;
  presetKey?: string;
}

export interface DailyLog {
  date: string;
  completedHabitIds: string[];
  waterGlasses: number;
  mood: MoodId;
  note: string;
  updatedAt: string;
}

export interface AppData {
  version: 1;
  profile: UserProfile;
  habits: Habit[];
  logs: Record<string, DailyLog>;
}

export interface StageDefinition {
  id: StageId;
  label: string;
  title: string;
  description: string;
  waterGoal: number;
  habitCountLabel: string;
  walkLabel: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unlocked: boolean;
}
