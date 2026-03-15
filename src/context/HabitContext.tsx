import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Habit } from '../types';
import { loadHabits, saveHabits } from '../utils/storage';
import { getTodayString } from '../utils/streaks';
import { scheduleHabitReminder, cancelHabitReminder } from '../utils/notifications';

interface HabitContextType {
  habits: Habit[];
  loading: boolean;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'completions'>) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleCompletion: (id: string) => Promise<void>;
  archiveHabit: (id: string) => Promise<void>;
  refreshHabits: () => Promise<void>;
  setHabits: (habits: Habit[]) => void;
}

const HabitContext = createContext<HabitContextType>({
  habits: [],
  loading: true,
  addHabit: async () => {},
  updateHabit: async () => {},
  deleteHabit: async () => {},
  toggleCompletion: async () => {},
  archiveHabit: async () => {},
  refreshHabits: async () => {},
  setHabits: () => {},
});

export const useHabits = () => useContext(HabitContext);

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

export const HabitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshHabits = useCallback(async () => {
    const loaded = await loadHabits();
    setHabits(loaded);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshHabits();
  }, [refreshHabits]);

  const persist = async (updated: Habit[]) => {
    setHabits(updated);
    await saveHabits(updated);
  };

  const addHabit = async (habitData: Omit<Habit, 'id' | 'createdAt' | 'completions'>) => {
    const newHabit: Habit = {
      ...habitData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      completions: [],
    };
    await persist([...habits, newHabit]);
    if (newHabit.reminderTime) {
      await scheduleHabitReminder(newHabit);
    }
  };

  const updateHabit = async (id: string, updates: Partial<Habit>) => {
    const updated = habits.map((h) => (h.id === id ? { ...h, ...updates } : h));
    await persist(updated);
    const habit = updated.find((h) => h.id === id);
    if (habit) {
      if (habit.reminderTime) {
        await scheduleHabitReminder(habit);
      } else {
        await cancelHabitReminder(id);
      }
    }
  };

  const deleteHabit = async (id: string) => {
    await cancelHabitReminder(id);
    await persist(habits.filter((h) => h.id !== id));
  };

  const toggleCompletion = async (id: string) => {
    const today = getTodayString();
    const updated = habits.map((h) => {
      if (h.id !== id) return h;
      const completions = h.completions.includes(today)
        ? h.completions.filter((d) => d !== today)
        : [...h.completions, today];
      return { ...h, completions };
    });
    await persist(updated);
  };

  const archiveHabit = async (id: string) => {
    await cancelHabitReminder(id);
    const updated = habits.map((h) =>
      h.id === id ? { ...h, archivedAt: new Date().toISOString() } : h
    );
    await persist(updated);
  };

  return (
    <HabitContext.Provider
      value={{
        habits,
        loading,
        addHabit,
        updateHabit,
        deleteHabit,
        toggleCompletion,
        archiveHabit,
        refreshHabits,
        setHabits: (h) => persist(h),
      }}
    >
      {children}
    </HabitContext.Provider>
  );
};
