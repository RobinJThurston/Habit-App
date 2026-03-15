import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { Habit } from '../types';

const ICONS = ['💪', '📚', '🏃', '🧘', '💧', '🥗', '😴', '✍️', '🎵', '🧹', '💰', '🎯', '⏰', '🌱', '🏋️', '📝'];
const COLORS = ['#6C63FF', '#FF6B6B', '#22C55E', '#F59E0B', '#3B82F6', '#EC4899', '#14B8A6', '#8B5CF6'];

interface Props {
  navigation: any;
  route?: { params?: { habit?: Habit } };
}

export const AddHabitScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { addHabit, updateHabit, deleteHabit } = useHabits();
  const editingHabit = route?.params?.habit;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('💪');
  const [color, setColor] = useState(COLORS[0]);
  const [reminderTime, setReminderTime] = useState('');
  const [reminderHour, setReminderHour] = useState('09');
  const [reminderMinute, setReminderMinute] = useState('00');
  const [reminderEnabled, setReminderEnabled] = useState(false);

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description);
      setIcon(editingHabit.icon);
      setColor(editingHabit.color);
      if (editingHabit.reminderTime) {
        setReminderEnabled(true);
        const [h, m] = editingHabit.reminderTime.split(':');
        setReminderHour(h);
        setReminderMinute(m);
      }
    }
  }, [editingHabit]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter a habit name.');
      return;
    }

    const time = reminderEnabled ? `${reminderHour}:${reminderMinute}` : undefined;

    if (editingHabit) {
      await updateHabit(editingHabit.id, {
        name: name.trim(),
        description: description.trim(),
        icon,
        color,
        reminderTime: time,
      });
    } else {
      await addHabit({
        name: name.trim(),
        description: description.trim(),
        icon,
        color,
        reminderTime: time,
      });
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!editingHabit) return;
    Alert.alert('Delete Habit', `Are you sure you want to delete "${editingHabit.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteHabit(editingHabit.id);
          navigation.popToTop();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.cancelBtn, { color: colors.textSecondary }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>
            {editingHabit ? 'Edit Habit' : 'New Habit'}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveBtn, { color: colors.primary }]}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Preview */}
        <View style={[styles.preview, { backgroundColor: color + '20', borderColor: color }]}>
          <Text style={styles.previewIcon}>{icon}</Text>
          <Text style={[styles.previewName, { color: colors.text }]}>
            {name || 'Habit Name'}
          </Text>
        </View>

        {/* Name */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>NAME</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g., Drink Water"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { backgroundColor: colors.card, color: colors.text, borderColor: colors.border },
          ]}
          maxLength={40}
        />

        {/* Description */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>DESCRIPTION (OPTIONAL)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="e.g., 8 glasses per day"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { backgroundColor: colors.card, color: colors.text, borderColor: colors.border },
          ]}
          maxLength={80}
        />

        {/* Icon */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>ICON</Text>
        <View style={styles.grid}>
          {ICONS.map((e) => (
            <TouchableOpacity
              key={e}
              onPress={() => setIcon(e)}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: icon === e ? color + '30' : colors.card,
                  borderColor: icon === e ? color : colors.border,
                },
              ]}
            >
              <Text style={styles.iconText}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Color */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>COLOR</Text>
        <View style={styles.colorRow}>
          {COLORS.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.colorBtn,
                {
                  backgroundColor: c,
                  borderWidth: color === c ? 3 : 0,
                  borderColor: '#FFF',
                  transform: [{ scale: color === c ? 1.2 : 1 }],
                },
              ]}
            />
          ))}
        </View>

        {/* Reminder */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>DAILY REMINDER</Text>
        <TouchableOpacity
          onPress={() => setReminderEnabled(!reminderEnabled)}
          style={[
            styles.toggleRow,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.toggleLabel, { color: colors.text }]}>Enable Reminder</Text>
          <View
            style={[
              styles.toggle,
              { backgroundColor: reminderEnabled ? colors.primary : colors.border },
            ]}
          >
            <View
              style={[
                styles.toggleKnob,
                { transform: [{ translateX: reminderEnabled ? 20 : 2 }] },
              ]}
            />
          </View>
        </TouchableOpacity>

        {reminderEnabled && (
          <View style={styles.timeRow}>
            <TextInput
              value={reminderHour}
              onChangeText={(t) => {
                const n = t.replace(/\D/g, '').slice(0, 2);
                if (parseInt(n || '0') <= 23) setReminderHour(n);
              }}
              keyboardType="number-pad"
              maxLength={2}
              style={[
                styles.timeInput,
                { backgroundColor: colors.card, color: colors.text, borderColor: colors.border },
              ]}
              placeholder="09"
              placeholderTextColor={colors.textSecondary}
            />
            <Text style={[styles.timeSep, { color: colors.text }]}>:</Text>
            <TextInput
              value={reminderMinute}
              onChangeText={(t) => {
                const n = t.replace(/\D/g, '').slice(0, 2);
                if (parseInt(n || '0') <= 59) setReminderMinute(n);
              }}
              keyboardType="number-pad"
              maxLength={2}
              style={[
                styles.timeInput,
                { backgroundColor: colors.card, color: colors.text, borderColor: colors.border },
              ]}
              placeholder="00"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        )}

        {/* Delete */}
        {editingHabit && (
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
            <Text style={[styles.deleteText, { color: colors.danger }]}>Delete Habit</Text>
          </TouchableOpacity>
        )}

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  cancelBtn: {
    fontSize: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  saveBtn: {
    fontSize: 16,
    fontWeight: '700',
  },
  preview: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 24,
  },
  previewIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  previewName: {
    fontSize: 18,
    fontWeight: '600',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 22,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  colorBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  toggleLabel: {
    fontSize: 16,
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
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  timeInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 24,
    fontWeight: '700',
    width: 70,
    textAlign: 'center',
  },
  timeSep: {
    fontSize: 24,
    fontWeight: '700',
  },
  deleteBtn: {
    marginTop: 32,
    alignItems: 'center',
    padding: 14,
  },
  deleteText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
