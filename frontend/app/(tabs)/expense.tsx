import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const API = process.env.EXPO_PUBLIC_BACKEND_URL;

const COLORS = {
  primary: '#2C5E3B',
  primaryFg: '#FFFFFF',
  secondary: '#E07A5F',
  background: '#F7F5F0',
  surface: '#FFFFFF',
  textPrimary: '#1A1C19',
  textSecondary: '#5C635A',
  border: '#E3E0D8',
  success: '#3B8262',
  warning: '#E07A5F',
};

const CATEGORIES = [
  'Salary for Murthy',
  'Salary for Military',
  'Labour for weeding',
  'Labour for ploughing',
  'Labour for lining',
  'Labour for maintenance of pipes, motor, etc.',
  'EB bill',
  'Fertilisers',
  'Labour for spray',
  'Tea and snacks',
  'Petrol for vehicle',
  'Diesel for machineries',
  'Others',
];

const FIXED_CATS = [
  'Salary for Murthy',
  'Salary for Military',
  'EB bill',
  'Labour for maintenance of pipes, motor, etc.',
  'Labour for weeding',
  'Labour for ploughing',
  'Labour for lining',
  'Labour for spray',
];

export default function ExpenseScreen() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [expenseType, setExpenseType] = useState<'fixed' | 'random'>('fixed');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const onSelectCategory = (cat: string) => {
    setCategory(cat);
    setExpenseType(FIXED_CATS.includes(cat) ? 'fixed' : 'random');
    setShowPicker(false);
  };

  const handleSave = async () => {
    if (!category) {
      Alert.alert('Error', 'Please select a category');
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          category,
          amount: Number(amount),
          expense_type: expenseType,
          notes,
        }),
      });
      if (res.ok) {
        Alert.alert('Success', 'Expense saved!');
        setCategory('');
        setAmount('');
        setNotes('');
        setExpenseType('fixed');
      } else {
        Alert.alert('Error', 'Failed to save expense');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text testID="expense-title" style={styles.header}>Add Expense</Text>

          {/* Date */}
          <Text style={styles.label}>Date</Text>
          <TextInput
            testID="expense-date-input"
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.textSecondary}
          />

          {/* Category Picker */}
          <Text style={styles.label}>Category</Text>
          <TouchableOpacity
            testID="expense-category-picker"
            style={styles.pickerBtn}
            onPress={() => setShowPicker(true)}
            activeOpacity={0.7}
          >
            <Text style={[styles.pickerText, !category && { color: COLORS.textSecondary }]}>
              {category || 'Select category'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>

          <Modal visible={showPicker} transparent animationType="slide">
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setShowPicker(false)}
            >
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Select Category</Text>
                <FlatList
                  data={CATEGORIES}
                  keyExtractor={(item) => item}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      testID={`category-option-${item.replace(/\s/g, '-').toLowerCase()}`}
                      style={[styles.optionItem, category === item && styles.optionSelected]}
                      onPress={() => onSelectCategory(item)}
                    >
                      <Text style={[styles.optionText, category === item && styles.optionTextSelected]}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </TouchableOpacity>
          </Modal>

          {/* Amount */}
          <Text style={styles.label}>Amount (₹)</Text>
          <TextInput
            testID="expense-amount-input"
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter amount"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
          />

          {/* Fixed / Random Toggle */}
          <Text style={styles.label}>Expense Type</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              testID="expense-type-fixed"
              style={[styles.toggleBtn, expenseType === 'fixed' && styles.toggleActive]}
              onPress={() => setExpenseType('fixed')}
              activeOpacity={0.7}
            >
              <Text style={[styles.toggleText, expenseType === 'fixed' && styles.toggleTextActive]}>
                Fixed
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="expense-type-random"
              style={[styles.toggleBtn, expenseType === 'random' && styles.toggleActive]}
              onPress={() => setExpenseType('random')}
              activeOpacity={0.7}
            >
              <Text style={[styles.toggleText, expenseType === 'random' && styles.toggleTextActive]}>
                Random
              </Text>
            </TouchableOpacity>
          </View>

          {/* Notes */}
          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput
            testID="expense-notes-input"
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Add notes..."
            placeholderTextColor={COLORS.textSecondary}
            multiline
            numberOfLines={3}
          />

          {/* Save */}
          <TouchableOpacity
            testID="expense-save-btn"
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-circle" size={22} color="#fff" />
            <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Expense'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
    marginTop: 4,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 16,
    fontSize: 16,
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  pickerBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pickerText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    flex: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  toggleBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '60%',
    padding: 20,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 16,
    textAlign: 'center',
  },
  optionItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 4,
  },
  optionSelected: {
    backgroundColor: '#E8F5E9',
  },
  optionText: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  optionTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
