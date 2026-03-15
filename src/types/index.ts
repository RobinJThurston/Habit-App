export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  createdAt: string;
  archivedAt?: string;
  reminderTime?: string; // HH:MM format
  completions: string[]; // ISO date strings (YYYY-MM-DD)
}

export interface HabitStats {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completionRate: number; // 0-1
  last30Days: boolean[]; // newest first
}

export interface DayData {
  date: string;
  completed: boolean;
}

export interface SyncData {
  habits: Habit[];
  exportedAt: string;
  version: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';
