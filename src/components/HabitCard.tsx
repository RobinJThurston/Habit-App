import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Habit } from '../types';
import { calculateStats, isCompletedToday, getWeekData } from '../utils/streaks';

interface Props {
  habit: Habit;
  onToggle: () => void;
  onPress: () => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const HabitCard: React.FC<Props> = ({ habit, onToggle, onPress }) => {
  const { colors } = useTheme();
  const completed = isCompletedToday(habit);
  const stats = calculateStats(habit);
  const weekData = getWeekData(habit);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: completed ? habit.color : colors.border,
          borderWidth: completed ? 2 : 1,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.habitInfo}>
          <Text style={styles.icon}>{habit.icon}</Text>
          <View style={styles.nameBlock}>
            <Text style={[styles.name, { color: colors.text }]}>{habit.name}</Text>
            {habit.description ? (
              <Text
                style={[styles.description, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {habit.description}
              </Text>
            ) : null}
          </View>
        </View>
        <TouchableOpacity
          onPress={onToggle}
          style={[
            styles.checkButton,
            {
              backgroundColor: completed ? habit.color : 'transparent',
              borderColor: completed ? habit.color : colors.border,
            },
          ]}
        >
          {completed && <Text style={styles.checkMark}>✓</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.weekRow}>
        {weekData.map((day, i) => (
          <View key={day.date} style={styles.dayCol}>
            <Text style={[styles.dayLabel, { color: colors.textSecondary }]}>
              {DAY_LABELS[i]}
            </Text>
            <View
              style={[
                styles.dayDot,
                {
                  backgroundColor: day.completed ? habit.color : colors.border,
                },
              ]}
            />
          </View>
        ))}
        <View style={styles.streakBadge}>
          <Text style={[styles.streakIcon]}>🔥</Text>
          <Text style={[styles.streakNumber, { color: colors.text }]}>
            {stats.currentStreak}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  habitInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 28,
    marginRight: 12,
  },
  nameBlock: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    marginTop: 2,
  },
  checkButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayCol: {
    alignItems: 'center',
    gap: 4,
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  dayDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,107,107,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  streakIcon: {
    fontSize: 14,
  },
  streakNumber: {
    fontSize: 14,
    fontWeight: '700',
  },
});
