import React, { useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { HabitCard } from '../components/HabitCard';
import { EmptyState } from '../components/EmptyState';
import { getTodayString, isCompletedToday } from '../utils/streaks';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors } = useTheme();
  const { habits, toggleCompletion, loading } = useHabits();

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archivedAt),
    [habits]
  );

  const completedCount = useMemo(
    () => activeHabits.filter(isCompletedToday).length,
    [activeHabits]
  );

  const now = new Date();
  const dateStr = `${WEEKDAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

  if (loading) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>{dateStr}</Text>
          <Text style={[styles.title, { color: colors.text }]}>My Habits</Text>
        </View>
        <View style={styles.progressBadge}>
          <Text style={[styles.progressText, { color: colors.primary }]}>
            {completedCount}/{activeHabits.length}
          </Text>
          <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>done</Text>
        </View>
      </View>

      {activeHabits.length > 0 && (
        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: activeHabits.length > 0
                  ? `${(completedCount / activeHabits.length) * 100}%`
                  : '0%',
              },
            ]}
          />
        </View>
      )}

      {activeHabits.length === 0 ? (
        <EmptyState onAdd={() => navigation.navigate('AddHabit')} />
      ) : (
        <FlatList
          data={activeHabits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <HabitCard
              habit={item}
              onToggle={() => toggleCompletion(item.id)}
              onPress={() => navigation.navigate('HabitDetail', { habitId: item.id })}
            />
          )}
        />
      )}

      <TouchableOpacity
        onPress={() => navigation.navigate('AddHabit')}
        style={[styles.fab, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  progressBadge: {
    alignItems: 'center',
  },
  progressText: {
    fontSize: 22,
    fontWeight: '800',
  },
  progressLabel: {
    fontSize: 12,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginHorizontal: 20,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '600',
    marginTop: -2,
  },
});
