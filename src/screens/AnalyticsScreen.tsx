import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { calculateStats, getTodayString, isCompletedToday } from '../utils/streaks';
import { CompletionBar } from '../components/CompletionBar';
import { StreakChart } from '../components/StreakChart';

export const AnalyticsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { habits } = useHabits();
  const activeHabits = habits.filter((h) => !h.archivedAt);

  const overview = useMemo(() => {
    const completedToday = activeHabits.filter(isCompletedToday).length;
    const allStats = activeHabits.map((h) => ({ habit: h, stats: calculateStats(h) }));
    const totalCompletions = allStats.reduce((sum, s) => sum + s.stats.totalCompletions, 0);
    const avgRate =
      allStats.length > 0
        ? allStats.reduce((sum, s) => sum + s.stats.completionRate, 0) / allStats.length
        : 0;
    const bestStreak = allStats.reduce(
      (max, s) => (s.stats.longestStreak > max.value ? { name: s.habit.name, icon: s.habit.icon, value: s.stats.longestStreak } : max),
      { name: '', icon: '', value: 0 }
    );

    return { completedToday, totalCompletions, avgRate, bestStreak, allStats };
  }, [activeHabits]);

  if (activeHabits.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={[styles.emptyText, { color: colors.text }]}>
            Add some habits to see analytics
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Analytics</Text>

        {/* Overview Cards */}
        <View style={styles.overviewGrid}>
          <View style={[styles.overviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.overviewEmoji}>📅</Text>
            <Text style={[styles.overviewValue, { color: colors.text }]}>
              {overview.completedToday}/{activeHabits.length}
            </Text>
            <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>Today</Text>
          </View>
          <View style={[styles.overviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.overviewEmoji}>✅</Text>
            <Text style={[styles.overviewValue, { color: colors.text }]}>
              {overview.totalCompletions}
            </Text>
            <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>Total Done</Text>
          </View>
          <View style={[styles.overviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.overviewEmoji}>📈</Text>
            <Text style={[styles.overviewValue, { color: colors.text }]}>
              {Math.round(overview.avgRate * 100)}%
            </Text>
            <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>Avg Rate</Text>
          </View>
        </View>

        {/* Best Streak */}
        {overview.bestStreak.value > 0 && (
          <View style={[styles.bestStreak, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.bestStreakIcon}>🏆</Text>
            <View>
              <Text style={[styles.bestStreakLabel, { color: colors.textSecondary }]}>
                Best Streak Ever
              </Text>
              <Text style={[styles.bestStreakValue, { color: colors.text }]}>
                {overview.bestStreak.icon} {overview.bestStreak.name} — {overview.bestStreak.value} days
              </Text>
            </View>
          </View>
        )}

        {/* Per-Habit Rates */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Completion Rates</Text>
          {overview.allStats.map(({ habit, stats }) => (
            <CompletionBar
              key={habit.id}
              label={`${habit.icon} ${habit.name}`}
              value={stats.completionRate}
              color={habit.color}
            />
          ))}
        </View>

        {/* Per-Habit 30-day charts */}
        <Text style={[styles.sectionHeader, { color: colors.text }]}>30-Day Activity</Text>
        {overview.allStats.map(({ habit, stats }) => (
          <StreakChart
            key={habit.id}
            data={stats.last30Days}
            color={habit.color}
            title={`${habit.icon} ${habit.name}`}
          />
        ))}

        {/* Streak Leaderboard */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Streak Leaderboard</Text>
          {overview.allStats
            .sort((a, b) => b.stats.currentStreak - a.stats.currentStreak)
            .map(({ habit, stats }, i) => (
              <View key={habit.id} style={styles.leaderRow}>
                <Text style={[styles.leaderRank, { color: colors.textSecondary }]}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}
                </Text>
                <Text style={[styles.leaderName, { color: colors.text }]}>
                  {habit.icon} {habit.name}
                </Text>
                <Text style={[styles.leaderStreak, { color: habit.color }]}>
                  🔥 {stats.currentStreak}
                </Text>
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
    paddingTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 20,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
  },
  overviewGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  overviewCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  overviewEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  overviewValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  overviewLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  bestStreak: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    gap: 12,
  },
  bestStreakIcon: {
    fontSize: 32,
  },
  bestStreakLabel: {
    fontSize: 12,
  },
  bestStreakValue: {
    fontSize: 16,
    fontWeight: '700',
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
    marginBottom: 16,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 4,
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  leaderRank: {
    fontSize: 16,
    width: 28,
  },
  leaderName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  leaderStreak: {
    fontSize: 15,
    fontWeight: '700',
  },
});
