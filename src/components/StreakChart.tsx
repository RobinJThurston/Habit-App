import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface Props {
  data: boolean[];
  color: string;
  title: string;
}

export const StreakChart: React.FC<Props> = ({ data, color, title }) => {
  const { colors } = useTheme();
  const reversed = [...data].reverse(); // oldest first

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <View style={styles.grid}>
        {reversed.map((completed, i) => (
          <View
            key={i}
            style={[
              styles.cell,
              {
                backgroundColor: completed ? color : colors.border,
                opacity: completed ? 1 : 0.3,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.labels}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>30 days ago</Text>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Today</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  cell: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  label: {
    fontSize: 11,
  },
});
