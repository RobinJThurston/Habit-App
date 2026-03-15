import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { calculateStats, getMonthGrid, isCompletedToday } from '../utils/streaks';
import { StreakChart } from '../components/StreakChart';
import { CompletionBar } from '../components/CompletionBar';

interface Props {
  navigation: any;
  route: { params: { habitId: string } };
}

const DAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const HabitDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { habits, toggleCompletion } = useHabits();
  const habit = habits.find((h) => h.id === route.params.habitId);

  if (!habit) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.text }]}>Habit not found</Text>
      </SafeAreaView>
    );
  }

  const stats = calculateStats(habit);
  const completed = isCompletedToday(habit);
  const now = new Date();
  const monthGrid = getMonthGrid(habit, now.getFullYear(), now.getMonth());

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.backBtn, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('AddHabit', { habit })}
          >
            <Text style={[styles.editBtn, { color: colors.primary }]}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: habit.color + '15' }]}>
          <Text style={styles.heroIcon}>{habit.icon}</Text>
          <Text style={[styles.heroName, { color: colors.text }]}>{habit.name}</Text>
          {habit.description ? (
            <Text style={[styles.heroDesc, { color: colors.textSecondary }]}>
              {habit.description}
            </Text>
          ) : null}
          <TouchableOpacity
            onPress={() => toggleCompletion(habit.id)}
            style={[
              styles.todayBtn,
              {
                backgroundColor: completed ? habit.color : 'transparent',
                borderColor: habit.color,
              },
            ]}
          >
            <Text
              style={[
                styles.todayBtnText,
                { color: completed ? '#FFF' : habit.color },
              ]}
            >
              {completed ? '✓ Completed Today' : 'Mark Complete'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.currentStreak}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Current</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.statEmoji}>🏆</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.longestStreak}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Best</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.statEmoji}>✅</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.totalCompletions}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total</Text>
          </View>
        </View>

        {/* Completion Rate */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <CompletionBar label="Completion Rate" value={stats.completionRate} color={habit.color} />
        </View>

        {/* 30 Day Chart */}
        <StreakChart data={stats.last30Days} color={habit.color} title="Last 30 Days" />

        {/* Month Calendar */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {MONTHS[now.getMonth()]} {now.getFullYear()}
          </Text>
          <View style={styles.calHeader}>
            {DAY_HEADERS.map((d, i) => (
              <Text key={i} style={[styles.calHeaderText, { color: colors.textSecondary }]}>
                {d}
              </Text>
            ))}
          </View>
          {monthGrid.map((week, wi) => (
            <View key={wi} style={styles.calWeek}>
              {week.map((day, di) => (
                <View key={di} style={styles.calDay}>
                  {day ? (
                    <View
                      style={[
                        styles.calDayInner,
                        {
                          backgroundColor: day.completed ? habit.color : 'transparent',
                          borderColor: day.completed ? habit.color : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.calDayText,
                          { color: day.completed ? '#FFF' : colors.text },
                        ]}
                      >
                        {parseInt(day.date.split('-')[2])}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
  },
  notFound: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  backBtn: {
    fontSize: 16,
    fontWeight: '600',
  },
  editBtn: {
    fontSize: 16,
    fontWeight: '600',
  },
  hero: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
  },
  heroIcon: {
    fontSize: 56,
    marginBottom: 8,
  },
  heroName: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  heroDesc: {
    fontSize: 14,
    marginBottom: 16,
  },
  todayBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
  },
  todayBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  calHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  calHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    width: 32,
    textAlign: 'center',
  },
  calWeek: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 6,
  },
  calDay: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calDayInner: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calDayText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
