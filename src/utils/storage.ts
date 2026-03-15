import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit, SyncData } from '../types';

const HABITS_KEY = '@habit_tracker_habits';
const SYNC_VERSION = 1;

export const loadHabits = async (): Promise<Habit[]> => {
  const data = await AsyncStorage.getItem(HABITS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveHabits = async (habits: Habit[]): Promise<void> => {
  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
};

export const exportData = async (): Promise<SyncData> => {
  const habits = await loadHabits();
  return {
    habits,
    exportedAt: new Date().toISOString(),
    version: SYNC_VERSION,
  };
};

export const importData = async (data: SyncData): Promise<void> => {
  if (data.version !== SYNC_VERSION) {
    throw new Error('Incompatible data version');
  }
  await saveHabits(data.habits);
};
