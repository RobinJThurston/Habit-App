import { Habit, HabitStats, DayData } from '../types';

const toDateString = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const daysBetween = (a: string, b: string): number => {
  const dateA = new Date(a + 'T00:00:00');
  const dateB = new Date(b + 'T00:00:00');
  return Math.round((dateB.getTime() - dateA.getTime()) / (1000 * 60 * 60 * 24));
};

export const getTodayString = (): string => toDateString(new Date());

export const isCompletedToday = (habit: Habit): boolean => {
  return habit.completions.includes(getTodayString());
};

export const calculateStats = (habit: Habit): HabitStats => {
  const today = getTodayString();
  const sorted = [...habit.completions].sort().reverse();

  // Current streak
  let currentStreak = 0;
  let checkDate = today;

  // If today isn't completed, start checking from yesterday
  if (!sorted.includes(today)) {
    checkDate = toDateString(addDays(new Date(), -1));
  }

  for (let i = 0; i < 1000; i++) {
    const dateStr = toDateString(addDays(new Date(checkDate + 'T00:00:00'), -i));
    if (sorted.includes(dateStr)) {
      currentStreak++;
    } else {
      break;
    }
  }

  // Longest streak
  let longestStreak = 0;
  let tempStreak = 0;
  const allSorted = [...habit.completions].sort();

  for (let i = 0; i < allSorted.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const diff = daysBetween(allSorted[i - 1], allSorted[i]);
      if (diff === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);
  }

  // Last 30 days
  const last30Days: boolean[] = [];
  for (let i = 0; i < 30; i++) {
    const dateStr = toDateString(addDays(new Date(), -i));
    last30Days.push(habit.completions.includes(dateStr));
  }

  // Completion rate (since creation)
  const createdDate = habit.createdAt.split('T')[0];
  const totalDays = Math.max(1, daysBetween(createdDate, today) + 1);
  const completionRate = habit.completions.length / totalDays;

  return {
    currentStreak,
    longestStreak,
    totalCompletions: habit.completions.length,
    completionRate: Math.min(1, completionRate),
    last30Days,
  };
};

export const getWeekData = (habit: Habit): DayData[] => {
  const days: DayData[] = [];
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = addDays(today, -((dayOfWeek + 6) % 7));

  for (let i = 0; i < 7; i++) {
    const date = toDateString(addDays(monday, i));
    days.push({
      date,
      completed: habit.completions.includes(date),
    });
  }
  return days;
};

export const getMonthGrid = (habit: Habit, year: number, month: number): (DayData | null)[][] => {
  const firstDay = new Date(year, month, 1);
  const startDow = (firstDay.getDay() + 6) % 7; // Monday-based
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weeks: (DayData | null)[][] = [];
  let week: (DayData | null)[] = new Array(startDow).fill(null);

  for (let day = 1; day <= daysInMonth; day++) {
    const date = toDateString(new Date(year, month, day));
    week.push({ date, completed: habit.completions.includes(date) });
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  return weeks;
};
