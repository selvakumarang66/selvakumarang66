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
};

const INCOME_SOURCES = [
  'Investment from Jayanthi Selvakumaran',
  'Sale of agricultural products',
  'Lease for arecanut trees',
  'Lease for coconut trees',
  'Others',
];

export default function IncomeScreen() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const handleSave = async () => {
    if (!source) {
      Alert.alert('Error', 'Please select an income source');
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/incomes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          source,
          amount: Number(amount),
          notes,
        }),
      });
      if (res.ok) {
        Alert.alert('Success', 'Income saved!');
        setSource('');
        setAmount('');
        setNotes('');
      } else {
        Alert.alert('Error', 'Failed to save income');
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
          <Text testID="income-title" style={styles.header}>Add Income</Text>

          {/* Date */}
          <Text style={styles.label}>Date</Text>
          <TextInput
            testID="income-date-input"
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.textSecondary}
          />

          {/* Source Picker */}
          <Text style={styles.label}>Income Source</Text>
          <TouchableOpacity
            testID="income-source-picker"
            style={styles.pickerBtn}
            onPress={() => setShowPicker(true)}
            activeOpacity={0.7}
          >
            <Text style={[styles.pickerText, !source && { color: COLORS.textSecondary }]}>
              {source || 'Select income source'}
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
                <Text style={styles.modalTitle}>Select Income Source</Text>
                <FlatList
                  data={INCOME_SOURCES}
                  keyExtractor={(item) => item}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      testID={`source-option-${item.replace(/\s/g, '-').toLowerCase()}`}
                      style={[styles.optionItem, source === item && styles.optionSelected]}
                      onPress={() => {
                        setSource(item);
                        setShowPicker(false);
                      }}
                    >
                      <Text style={[styles.optionText, source === item && styles.optionTextSelected]}>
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
            testID="income-amount-input"
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter amount"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
          />

          {/* Notes */}
          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput
            testID="income-notes-input"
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
            testID="income-save-btn"
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-circle" size={22} color="#fff" />
            <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Income'}</Text>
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
  saveBtn: {
    backgroundColor: COLORS.success,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '50%',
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
    color: COLORS.success,
    fontWeight: '600',
  },
});
