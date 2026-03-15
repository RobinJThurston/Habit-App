import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { requestPermissions, cancelAllReminders } from '../utils/notifications';
import { exportData, importData } from '../utils/storage';
import { ThemeMode, SyncData } from '../types';
import * as Clipboard from 'expo-clipboard';

export const SettingsScreen: React.FC = () => {
  const { colors, themeMode, setThemeMode, isDark } = useTheme();
  const { habits, refreshHabits } = useHabits();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const themes: { label: string; value: ThemeMode; icon: string }[] = [
    { label: 'Light', value: 'light', icon: '☀️' },
    { label: 'Dark', value: 'dark', icon: '🌙' },
    { label: 'System', value: 'system', icon: '📱' },
  ];

  const handleNotificationToggle = async () => {
    if (!notificationsEnabled) {
      const granted = await requestPermissions();
      if (granted) {
        setNotificationsEnabled(true);
        Alert.alert('Enabled', 'Notifications are now enabled for your habits.');
      } else {
        Alert.alert(
          'Permission Required',
          'Please enable notifications in your device settings.'
        );
      }
    } else {
      await cancelAllReminders();
      setNotificationsEnabled(false);
      Alert.alert('Disabled', 'All habit reminders have been cancelled.');
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const json = JSON.stringify(data);

      await Share.share({
        message: json,
        title: 'Habit Tracker Backup',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to export data.');
    }
  };

  const handleCopyExport = async () => {
    try {
      const data = await exportData();
      const json = JSON.stringify(data);
      await Clipboard.setStringAsync(json);
      Alert.alert('Copied', 'Backup data copied to clipboard.');
    } catch (error) {
      Alert.alert('Error', 'Failed to copy data.');
    }
  };

  const handleImport = () => {
    Alert.prompt(
      'Import Data',
      'Paste your backup JSON data below. This will replace all existing data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          onPress: async (text) => {
            if (!text) return;
            try {
              const data: SyncData = JSON.parse(text);
              if (!data.habits || !data.exportedAt) {
                throw new Error('Invalid format');
              }
              await importData(data);
              await refreshHabits();
              Alert.alert('Success', `Imported ${data.habits.length} habits.`);
            } catch {
              Alert.alert('Error', 'Invalid backup data. Please check the format.');
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const activeHabits = habits.filter((h) => !h.archivedAt);
  const archivedHabits = habits.filter((h) => h.archivedAt);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

        {/* Theme */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>APPEARANCE</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {themes.map((t) => (
            <TouchableOpacity
              key={t.value}
              onPress={() => setThemeMode(t.value)}
              style={[
                styles.themeOption,
                {
                  backgroundColor:
                    themeMode === t.value ? colors.primaryLight : 'transparent',
                  borderColor: themeMode === t.value ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={styles.themeIcon}>{t.icon}</Text>
              <Text
                style={[
                  styles.themeLabel,
                  {
                    color: themeMode === t.value ? colors.primary : colors.text,
                    fontWeight: themeMode === t.value ? '700' : '500',
                  },
                ]}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Notifications */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>NOTIFICATIONS</Text>
        <TouchableOpacity
          onPress={handleNotificationToggle}
          style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>🔔</Text>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Daily Reminders</Text>
          </View>
          <View
            style={[
              styles.toggle,
              { backgroundColor: notificationsEnabled ? colors.primary : colors.border },
            ]}
          >
            <View
              style={[
                styles.toggleKnob,
                { transform: [{ translateX: notificationsEnabled ? 20 : 2 }] },
              ]}
            />
          </View>
        </TouchableOpacity>
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Set individual reminder times when editing each habit.
        </Text>

        {/* Cloud Sync */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>CLOUD SYNC</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity onPress={handleExport} style={styles.syncRow}>
            <Text style={styles.rowIcon}>📤</Text>
            <View style={styles.syncInfo}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>Export Data</Text>
              <Text style={[styles.syncDesc, { color: colors.textSecondary }]}>
                Share your habit data as backup
              </Text>
            </View>
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <TouchableOpacity onPress={handleCopyExport} style={styles.syncRow}>
            <Text style={styles.rowIcon}>📋</Text>
            <View style={styles.syncInfo}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>Copy to Clipboard</Text>
              <Text style={[styles.syncDesc, { color: colors.textSecondary }]}>
                Copy backup data for manual transfer
              </Text>
            </View>
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <TouchableOpacity onPress={handleImport} style={styles.syncRow}>
            <Text style={styles.rowIcon}>📥</Text>
            <View style={styles.syncInfo}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>Import Data</Text>
              <Text style={[styles.syncDesc, { color: colors.textSecondary }]}>
                Restore from a backup
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>DATA</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.dataRow}>
            <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>Active Habits</Text>
            <Text style={[styles.dataValue, { color: colors.text }]}>{activeHabits.length}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.dataRow}>
            <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>Archived</Text>
            <Text style={[styles.dataValue, { color: colors.text }]}>{archivedHabits.length}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.dataRow}>
            <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>Total Completions</Text>
            <Text style={[styles.dataValue, { color: colors.text }]}>
              {habits.reduce((sum, h) => sum + h.completions.length, 0)}
            </Text>
          </View>
        </View>

        {/* App Info */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Habit Tracker v1.0.0
          </Text>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Built with React Native + Expo
          </Text>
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
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 16,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    borderRadius: 0,
    gap: 10,
  },
  themeIcon: {
    fontSize: 18,
  },
  themeLabel: {
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowIcon: {
    fontSize: 20,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
  },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFF',
  },
  hint: {
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  syncInfo: {
    flex: 1,
  },
  syncDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginHorizontal: 14,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
  },
  dataLabel: {
    fontSize: 15,
  },
  dataValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
    gap: 4,
  },
  footerText: {
    fontSize: 13,
  },
});
