import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';

const API = process.env.EXPO_PUBLIC_BACKEND_URL;
const screenWidth = Dimensions.get('window').width;

const COLORS = {
  primary: '#2C5E3B',
  secondary: '#E07A5F',
  background: '#F7F5F0',
  surface: '#FFFFFF',
  textPrimary: '#1A1C19',
  textSecondary: '#5C635A',
  border: '#E3E0D8',
  success: '#3B8262',
  warning: '#E07A5F',
  danger: '#D9423E',
};

const CHART_COLORS = [
  '#2C5E3B', '#E07A5F', '#4A7B59', '#D9423E', '#3B8262',
  '#8B6914', '#5C635A', '#7B4A9E', '#1A8C7A', '#C44D58',
  '#2D7D9A', '#E8A838', '#6B8E23',
];

function formatINR(n: number): string {
  if (!n) return '₹0';
  const abs = Math.abs(n);
  const s = abs.toFixed(0);
  let result = '';
  const len = s.length;
  if (len <= 3) { result = s; }
  else {
    result = s.slice(-3);
    let remaining = s.slice(0, len - 3);
    while (remaining.length > 2) {
      result = remaining.slice(-2) + ',' + result;
      remaining = remaining.slice(0, remaining.length - 2);
    }
    if (remaining.length > 0) result = remaining + ',' + result;
  }
  return (n < 0 ? '-₹' : '₹') + result;
}

interface ReportsData {
  weekly_by_category: Record<string, number>;
  monthly_by_category: Record<string, number>;
  all_by_category: Record<string, number>;
  total_fixed: number;
  total_random: number;
  total_income: number;
  total_expense: number;
  monthly_income_by_source: Record<string, number>;
}

export default function ReportsScreen() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/reports`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Reports fetch error:', err);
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
    weekly_by_category: {},
    monthly_by_category: {},
    all_by_category: {},
    total_fixed: 0,
    total_random: 0,
    total_income: 0,
    total_expense: 0,
    monthly_income_by_source: {},
  };

  const hasExpenses = Object.keys(d.all_by_category).length > 0;
  const totalFixedRandom = d.total_fixed + d.total_random;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <Text testID="reports-title" style={styles.header}>Reports</Text>

        {/* Income vs Expense */}
        <View testID="income-vs-expense-card" style={styles.card}>
          <Text style={styles.cardTitle}>Income vs Expense</Text>
          <View style={styles.barContainer}>
            <View style={styles.barRow}>
              <Text style={styles.barLabel}>Income</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      backgroundColor: COLORS.success,
                      width: d.total_income > 0
                        ? `${Math.min((d.total_income / Math.max(d.total_income, d.total_expense)) * 100, 100)}%`
                        : '0%',
                    },
                  ]}
                />
              </View>
              <Text style={styles.barValue}>{formatINR(d.total_income)}</Text>
            </View>
            <View style={styles.barRow}>
              <Text style={styles.barLabel}>Expense</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      backgroundColor: COLORS.danger,
                      width: d.total_expense > 0
                        ? `${Math.min((d.total_expense / Math.max(d.total_income, d.total_expense)) * 100, 100)}%`
                        : '0%',
                    },
                  ]}
                />
              </View>
              <Text style={styles.barValue}>{formatINR(d.total_expense)}</Text>
            </View>
          </View>
        </View>

        {/* Fixed vs Random */}
        <View testID="fixed-vs-random-card" style={styles.card}>
          <Text style={styles.cardTitle}>Fixed vs Random Expenses</Text>
          {totalFixedRandom > 0 ? (
            <>
              <View style={styles.splitBar}>
                <View
                  style={[
                    styles.splitBarLeft,
                    { flex: d.total_fixed || 1 },
                  ]}
                />
                <View
                  style={[
                    styles.splitBarRight,
                    { flex: d.total_random || 1 },
                  ]}
                />
              </View>
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
                  <Text style={styles.legendText}>Fixed: {formatINR(d.total_fixed)}</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.warning }]} />
                  <Text style={styles.legendText}>Random: {formatINR(d.total_random)}</Text>
                </View>
              </View>
            </>
          ) : (
            <Text style={styles.emptyText}>No expenses recorded yet</Text>
          )}
        </View>

        {/* Weekly Category Breakdown */}
        <View testID="weekly-summary-card" style={styles.card}>
          <Text style={styles.cardTitle}>Weekly Expenses by Category</Text>
          {Object.keys(d.weekly_by_category).length > 0 ? (
            Object.entries(d.weekly_by_category)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, amt], i) => (
                <View key={cat} style={styles.catRow}>
                  <View style={[styles.catDot, { backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }]} />
                  <Text style={styles.catName} numberOfLines={1}>{cat}</Text>
                  <Text style={styles.catAmount}>{formatINR(amt)}</Text>
                </View>
              ))
          ) : (
            <Text style={styles.emptyText}>No expenses this week</Text>
          )}
        </View>

        {/* Monthly Category Breakdown */}
        <View testID="monthly-summary-card" style={styles.card}>
          <Text style={styles.cardTitle}>Monthly Expenses by Category</Text>
          {Object.keys(d.monthly_by_category).length > 0 ? (
            Object.entries(d.monthly_by_category)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, amt], i) => (
                <View key={cat} style={styles.catRow}>
                  <View style={[styles.catDot, { backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }]} />
                  <Text style={styles.catName} numberOfLines={1}>{cat}</Text>
                  <Text style={styles.catAmount}>{formatINR(amt)}</Text>
                </View>
              ))
          ) : (
            <Text style={styles.emptyText}>No expenses this month</Text>
          )}
        </View>

        {/* All-time Category Breakdown */}
        <View testID="alltime-summary-card" style={styles.card}>
          <Text style={styles.cardTitle}>All-Time Category Spending</Text>
          {hasExpenses ? (
            Object.entries(d.all_by_category)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, amt], i) => {
                const total = Object.values(d.all_by_category).reduce((a, b) => a + b, 0);
                const pct = total > 0 ? (amt / total) * 100 : 0;
                return (
                  <View key={cat} style={styles.catRowFull}>
                    <View style={styles.catRowTop}>
                      <View style={[styles.catDot, { backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }]} />
                      <Text style={styles.catName} numberOfLines={1}>{cat}</Text>
                      <Text style={styles.catAmount}>{formatINR(amt)}</Text>
                    </View>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                            width: `${pct}%`,
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })
          ) : (
            <Text style={styles.emptyText}>No expenses recorded yet</Text>
          )}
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
    marginBottom: 24,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  barContainer: {
    gap: 12,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barLabel: {
    width: 60,
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  barTrack: {
    flex: 1,
    height: 24,
    backgroundColor: '#F0EDE6',
    borderRadius: 12,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 12,
  },
  barValue: {
    width: 80,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'right',
  },
  splitBar: {
    flexDirection: 'row',
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
  },
  splitBarLeft: {
    backgroundColor: COLORS.primary,
  },
  splitBarRight: {
    backgroundColor: COLORS.warning,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F3EE',
  },
  catRowFull: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F3EE',
  },
  catRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  catDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  catName: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  catAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#F0EDE6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
