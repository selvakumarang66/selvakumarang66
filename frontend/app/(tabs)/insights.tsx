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
import { Ionicons } from '@expo/vector-icons';

const API = process.env.EXPO_PUBLIC_BACKEND_URL;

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

interface InsightsData {
  top_category: { name: string; amount: number } | null;
  category_breakdown: Array<{ category: string; amount: number; percentage: number }>;
  warnings: Array<{ category: string; amount: number; percentage: number; message: string }>;
  total_random: number;
  savings_10: number;
  savings_20: number;
  savings_30: number;
  tips: string[];
}

export default function InsightsScreen() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/insights`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Insights fetch error:', err);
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
    top_category: null,
    category_breakdown: [],
    warnings: [],
    total_random: 0,
    savings_10: 0,
    savings_20: 0,
    savings_30: 0,
    tips: [],
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <Text testID="insights-title" style={styles.header}>Insights</Text>

        {/* Top Spending Category */}
        {d.top_category && (
          <View testID="top-category-card" style={styles.topCard}>
            <View style={styles.topCardIcon}>
              <Ionicons name="trending-up" size={28} color={COLORS.danger} />
            </View>
            <Text style={styles.topCardLabel}>Highest Spending Category</Text>
            <Text style={styles.topCardName}>{d.top_category.name}</Text>
            <Text style={styles.topCardAmount}>{formatINR(d.top_category.amount)}</Text>
          </View>
        )}

        {/* Warnings */}
        {d.warnings.length > 0 && (
          <View testID="warnings-section" style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="warning" size={18} color={COLORS.warning} /> Waste Alerts
            </Text>
            {d.warnings.map((w, i) => (
              <View key={i} testID={`warning-${i}`} style={styles.warningCard}>
                <View style={styles.warningHeader}>
                  <Ionicons name="alert-circle" size={20} color={COLORS.danger} />
                  <Text style={styles.warningCategory}>{w.category}</Text>
                  <Text style={styles.warningPct}>{w.percentage}%</Text>
                </View>
                <Text style={styles.warningMsg}>{w.message}</Text>
                <Text style={styles.warningAmount}>Amount: {formatINR(w.amount)}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Savings Potential */}
        {d.total_random > 0 && (
          <View testID="savings-potential-card" style={styles.card}>
            <Text style={styles.cardTitle}>Savings Potential</Text>
            <Text style={styles.cardSubtitle}>
              Your total random expenses: {formatINR(d.total_random)}
            </Text>
            <Text style={styles.cardSubtitle}>If you reduce random expenses:</Text>
            <View style={styles.savingsGrid}>
              <View style={[styles.savingsItem, { backgroundColor: '#E8F5E9' }]}>
                <Text style={styles.savingsPct}>10% cut</Text>
                <Text style={styles.savingsAmt}>Save {formatINR(d.savings_10)}</Text>
              </View>
              <View style={[styles.savingsItem, { backgroundColor: '#C8E6C9' }]}>
                <Text style={styles.savingsPct}>20% cut</Text>
                <Text style={styles.savingsAmt}>Save {formatINR(d.savings_20)}</Text>
              </View>
              <View style={[styles.savingsItem, { backgroundColor: '#A5D6A7' }]}>
                <Text style={styles.savingsPct}>30% cut</Text>
                <Text style={styles.savingsAmt}>Save {formatINR(d.savings_30)}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Category Breakdown */}
        {d.category_breakdown.length > 0 && (
          <View testID="category-breakdown-card" style={styles.card}>
            <Text style={styles.cardTitle}>Spending Breakdown</Text>
            {d.category_breakdown.map((item, i) => (
              <View key={item.category} style={styles.breakdownRow}>
                <View style={styles.breakdownInfo}>
                  <Text style={styles.breakdownName} numberOfLines={1}>{item.category}</Text>
                  <Text style={styles.breakdownPct}>{item.percentage}%</Text>
                </View>
                <View style={styles.breakdownBar}>
                  <View
                    style={[
                      styles.breakdownFill,
                      {
                        width: `${item.percentage}%`,
                        backgroundColor: item.percentage > 20 ? COLORS.danger : item.percentage > 10 ? COLORS.warning : COLORS.success,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.breakdownAmt}>{formatINR(item.amount)}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Tips */}
        <View testID="tips-section" style={styles.card}>
          <Text style={styles.cardTitle}>
            <Ionicons name="bulb-outline" size={18} color={COLORS.primary} /> Money Saving Tips
          </Text>
          {d.tips.map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <View style={styles.tipBullet}>
                <Text style={styles.tipBulletText}>{i + 1}</Text>
              </View>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        {/* Empty state */}
        {!d.top_category && d.warnings.length === 0 && (
          <View testID="empty-insights" style={styles.emptyCard}>
            <Ionicons name="leaf-outline" size={48} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>No Data Yet</Text>
            <Text style={styles.emptyText}>Start adding expenses and income to see insights about your farm spending.</Text>
          </View>
        )}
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
  topCard: {
    backgroundColor: '#FFF3F0',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FFD7CC',
  },
  topCardIcon: {
    marginBottom: 8,
  },
  topCardLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  topCardName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  topCardAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.danger,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  warningCard: {
    backgroundColor: '#FFF8F0',
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  warningCategory: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  warningPct: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.danger,
  },
  warningMsg: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
    lineHeight: 18,
  },
  warningAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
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
  cardSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  savingsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  savingsItem: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  savingsPct: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  savingsAmt: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  breakdownRow: {
    marginBottom: 12,
  },
  breakdownInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  breakdownName: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  breakdownPct: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: 8,
  },
  breakdownBar: {
    height: 8,
    backgroundColor: '#F0EDE6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 2,
  },
  breakdownFill: {
    height: '100%',
    borderRadius: 4,
  },
  breakdownAmt: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'right',
  },
  tipRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  tipBullet: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBulletText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 40,
  },
});
