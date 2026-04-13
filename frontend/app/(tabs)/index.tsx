import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';

const API = process.env.EXPO_PUBLIC_BACKEND_URL;

const COLORS = {
  primary: '#2C5E3B',
  primaryFg: '#FFFFFF',
  secondary: '#E07A5F',
  accent: '#4A7B59',
  background: '#F7F5F0',
  surface: '#FFFFFF',
  textPrimary: '#1A1C19',
  textSecondary: '#5C635A',
  border: '#E3E0D8',
  success: '#3B8262',
  warning: '#E07A5F',
  danger: '#D9423E',
};

function formatINR(n: number): string {
  if (n === undefined || n === null) return '₹0';
  const abs = Math.abs(n);
  const s = abs.toFixed(0);
  let result = '';
  const len = s.length;
  if (len <= 3) {
    result = s;
  } else {
    result = s.slice(-3);
    let remaining = s.slice(0, len - 3);
    while (remaining.length > 2) {
      result = remaining.slice(-2) + ',' + result;
      remaining = remaining.slice(0, remaining.length - 2);
    }
    if (remaining.length > 0) {
      result = remaining + ',' + result;
    }
  }
  return (n < 0 ? '-₹' : '₹') + result;
}

interface DashboardData {
  total_income: number;
  total_expense: number;
  net_balance: number;
  weekly_fixed: number;
  weekly_random: number;
  monthly_fixed: number;
  monthly_random: number;
  savings_10: number;
  savings_20: number;
  savings_30: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/dashboard`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchData();
    }, [fetchData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const d = data || {
    total_income: 0,
    total_expense: 0,
    net_balance: 0,
    weekly_fixed: 0,
    weekly_random: 0,
    monthly_fixed: 0,
    monthly_random: 0,
    savings_10: 0,
    savings_20: 0,
    savings_30: 0,
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text testID="dashboard-title" style={styles.header}>Jayanthi Farm Manager</Text>

        {/* Balance Card */}
        <View testID="balance-card" style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Net Balance</Text>
          <Text testID="net-balance" style={styles.balanceAmount}>{formatINR(d.net_balance)}</Text>
          <View style={styles.balanceRow}>
            <View style={styles.balanceCol}>
              <Text style={styles.balanceSubLabel}>Income</Text>
              <Text testID="total-income" style={styles.balanceSubAmount}>{formatINR(d.total_income)}</Text>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceCol}>
              <Text style={styles.balanceSubLabel}>Expenses</Text>
              <Text testID="total-expense" style={styles.balanceSubAmount}>{formatINR(d.total_expense)}</Text>
            </View>
          </View>
        </View>

        {/* Weekly Summary */}
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.cardRow}>
          <View testID="weekly-fixed-card" style={[styles.miniCard, { borderLeftColor: COLORS.primary }]}>
            <Text style={styles.miniLabel}>Fixed</Text>
            <Text style={styles.miniAmount}>{formatINR(d.weekly_fixed)}</Text>
          </View>
          <View testID="weekly-random-card" style={[styles.miniCard, { borderLeftColor: COLORS.warning }]}>
            <Text style={styles.miniLabel}>Random</Text>
            <Text style={styles.miniAmount}>{formatINR(d.weekly_random)}</Text>
          </View>
        </View>

        {/* Monthly Summary */}
        <Text style={styles.sectionTitle}>This Month</Text>
        <View style={styles.cardRow}>
          <View testID="monthly-fixed-card" style={[styles.miniCard, { borderLeftColor: COLORS.primary }]}>
            <Text style={styles.miniLabel}>Fixed</Text>
            <Text style={styles.miniAmount}>{formatINR(d.monthly_fixed)}</Text>
          </View>
          <View testID="monthly-random-card" style={[styles.miniCard, { borderLeftColor: COLORS.warning }]}>
            <Text style={styles.miniLabel}>Random</Text>
            <Text style={styles.miniAmount}>{formatINR(d.monthly_random)}</Text>
          </View>
        </View>

        {/* Savings Summary */}
        <Text style={styles.sectionTitle}>Potential Savings</Text>
        <View testID="savings-card" style={styles.savingsCard}>
          <Text style={styles.savingsText}>If you reduce random expenses:</Text>
          <View style={styles.savingsRow}>
            <View style={styles.savingsItem}>
              <Text style={styles.savingsPct}>10%</Text>
              <Text style={styles.savingsAmt}>{formatINR(d.savings_10)}</Text>
            </View>
            <View style={styles.savingsItem}>
              <Text style={styles.savingsPct}>20%</Text>
              <Text style={styles.savingsAmt}>{formatINR(d.savings_20)}</Text>
            </View>
            <View style={styles.savingsItem}>
              <Text style={styles.savingsPct}>30%</Text>
              <Text style={styles.savingsAmt}>{formatINR(d.savings_30)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 20,
  },
  balanceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceCol: {
    flex: 1,
  },
  balanceDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginHorizontal: 16,
  },
  balanceSubLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
    marginBottom: 4,
  },
  balanceSubAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  miniCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  miniLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginBottom: 6,
  },
  miniAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  savingsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  savingsText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  savingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  savingsItem: {
    alignItems: 'center',
    flex: 1,
  },
  savingsPct: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.success,
    marginBottom: 4,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    overflow: 'hidden',
  },
  savingsAmt: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
});
