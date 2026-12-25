import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getBudgetStatus,
  getMonthlySpent,
  getMonthlySpendingByCategory,
  sortNewestFirst,
  updateExpense,
  validateExpense
} from './expenseUtils';

const STORAGE_KEY = '@expense-tracker/data-v1';
const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Other'];
const COLORS = {
  background: '#f6f7fb',
  ink: '#172033',
  muted: '#778198',
  line: '#e7eaf1',
  primary: '#5465e8',
  pale: '#eef0ff',
  green: '#198a65',
  red: '#c84454',
  white: '#fff'
};

function money(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState(0);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [editingId, setEditingId] = useState(null);
  const [budgetInput, setBudgetInput] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Read once before enabling saves, so startup never replaces stored data.
  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const data = JSON.parse(saved);
          if (active) {
            setExpenses(Array.isArray(data.expenses) ? data.expenses : []);
            setBudget(Number.isFinite(data.budget) ? data.budget : 0);
            setBudgetInput(data.budget ? String(data.budget) : '');
          }
        }
      } catch (error) {
        if (active) setLoadError(true);
        Alert.alert('Could not load saved data', 'Your saved information may be unavailable.');
      } finally {
        if (active) setLoaded(true);
      }
    }
    loadData();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!loaded || loadError) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ expenses, budget })).catch(() => {
      Alert.alert('Save failed', 'Please check your device storage and try again.');
    });
  }, [expenses, budget, loaded, loadError]);

  const spent = getMonthlySpent(expenses);
  const categorySpending = getMonthlySpendingByCategory(expenses, CATEGORIES);
  const { remaining, overBudget } = getBudgetStatus(spent, budget);
  const sortedExpenses = sortNewestFirst(expenses);

  function addExpense() {
    const result = validateExpense(title, amount);
    if (result.error === 'title') return Alert.alert('Add a title', 'Enter what this expense was for.');
    if (result.error === 'amount') {
      return Alert.alert('Enter a valid amount', 'Amount must be greater than zero.');
    }
    if (editingId) {
      setExpenses((current) => updateExpense(current, editingId, title, amount, category).expenses || current);
      setEditingId(null);
    } else {
      setExpenses((current) => [{ id: `${Date.now()}-${Math.random()}`, ...result.expense, category, date: new Date().toISOString() }, ...current]);
    }
    setTitle('');
    setAmount('');
    setCategory('Food');
  }

  function startEditing(item) {
    setEditingId(item.id);
    setTitle(item.title);
    setAmount(String(item.amount));
    setCategory(item.category);
  }

  function cancelEditing() {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setCategory('Food');
  }

  function saveBudget() {
    const value = budgetInput.trim() ? Number(budgetInput) : 0;
    if (!Number.isFinite(value) || value < 0) return Alert.alert('Enter a valid budget', 'Budget cannot be negative.');
    setBudget(value);
  }

  function deleteExpense(item) {
    Alert.alert('Delete expense?', `Remove “${item.title}” from your list?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setExpenses((current) => current.filter((expense) => expense.id !== item.id)) }
    ]);
  }

  function renderExpense({ item }) {
    return (
      <View style={styles.expenseRow}>
        <View style={styles.categoryIcon}><Text style={styles.categoryIconText}>{item.category.slice(0, 1)}</Text></View>
        <View style={styles.expenseInfo}>
          <Text style={styles.expenseTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.expenseMeta}>{item.category} · {new Date(item.date).toLocaleDateString()}</Text>
        </View>
        <Text style={styles.expenseAmount}>−₹{money(item.amount)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${item.title}`} onPress={() => startEditing(item)} style={styles.editButton}>
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${item.title}`} onPress={() => deleteExpense(item)} style={styles.deleteButton}>
          <Text style={styles.deleteText}>×</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View><Text style={styles.eyebrow}>YOUR MONEY, IN VIEW</Text><Text style={styles.heading}>Expenses</Text></View>
            <View style={styles.headerMark}><Text style={styles.headerMarkText}>₹</Text></View>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.cardLabel}>SPENT THIS MONTH</Text>
            <Text style={styles.total}>₹{money(spent)}</Text>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryBottom}>
              <View><Text style={styles.summaryLabel}>Monthly budget</Text><Text style={styles.summaryValue}>{budget ? `₹${money(budget)}` : 'Not set'}</Text></View>
              <View style={styles.alignRight}><Text style={styles.summaryLabel}>{overBudget ? 'Over budget' : 'Remaining'}</Text><Text style={[styles.summaryValue, overBudget && styles.overText]}>{budget ? `${overBudget ? '−' : ''}₹${money(Math.abs(remaining))}` : '—'}</Text></View>
            </View>
          </View>

          {overBudget && <View style={styles.warning}><Text style={styles.warningText}>You’re ₹{money(spent - budget)} over your monthly budget.</Text></View>}

          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>This month by category</Text></View>
          <View style={styles.categorySummary}>
            {CATEGORIES.map((item) => (
              <View key={item} style={styles.categorySummaryRow}>
                <Text style={styles.categorySummaryName}>{item}</Text>
                <Text style={styles.categorySummaryAmount}>₹{money(categorySpending[item])}</Text>
              </View>
            ))}
          </View>

          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Monthly budget</Text><Text style={styles.sectionHint}>Set a spending limit</Text></View>
          <View style={styles.budgetRow}>
            <View style={styles.inputWrap}><Text style={styles.dollarSign}>₹</Text><TextInput accessibilityLabel="Monthly budget" style={styles.budgetInput} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor="#a0a8b8" value={budgetInput} onChangeText={setBudgetInput} onSubmitEditing={saveBudget} /></View>
            <Pressable accessibilityRole="button" onPress={saveBudget} style={styles.smallButton}><Text style={styles.smallButtonText}>Save budget</Text></Pressable>
          </View>

          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{editingId ? 'Edit expense' : 'Add expense'}</Text></View>
          <View style={styles.formCard}>
            <TextInput accessibilityLabel="Expense title" style={styles.textInput} placeholder="What did you spend on?" placeholderTextColor="#a0a8b8" value={title} onChangeText={setTitle} returnKeyType="next" />
            <View style={styles.formDivider} />
            <View style={styles.amountRow}><View style={styles.amountWrap}><Text style={styles.dollarSign}>₹</Text><TextInput accessibilityLabel="Expense amount" style={styles.amountInput} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor="#a0a8b8" value={amount} onChangeText={setAmount} onSubmitEditing={addExpense} /></View><Text style={styles.formNote}>Amount</Text></View>
            <Text style={styles.categoryLabel}>CATEGORY</Text>
            <View style={styles.categoryChips}>{CATEGORIES.map((item) => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: category === item }} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipSelected]}><Text style={[styles.chipText, category === item && styles.chipTextSelected]}>{item}</Text></Pressable>)}</View>
            <Pressable accessibilityRole="button" onPress={addExpense} style={styles.addButton}><Text style={styles.addButtonText}>{editingId ? 'Save changes' : 'Add expense'}</Text></Pressable>
            {editingId && <Pressable accessibilityRole="button" onPress={cancelEditing} style={styles.cancelButton}><Text style={styles.cancelText}>Cancel editing</Text></Pressable>}
          </View>

          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Recent expenses</Text><Text style={styles.sectionHint}>{expenses.length} {expenses.length === 1 ? 'item' : 'items'}</Text></View>
          {sortedExpenses.length ? <FlatList data={sortedExpenses} renderItem={renderExpense} keyExtractor={(item) => item.id} scrollEnabled={false} ItemSeparatorComponent={() => <View style={styles.listDivider} />} /> : <View style={styles.emptyState}><View style={styles.emptyIcon}><Text style={styles.emptyIconText}>＋</Text></View><Text style={styles.emptyTitle}>Nothing here yet</Text><Text style={styles.emptyText}>Add your first expense above and it’ll show up here.</Text></View>}
          <Text style={styles.footer}>Your expense data stays on this device.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 38 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  eyebrow: { color: COLORS.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 5 },
  heading: { color: COLORS.ink, fontSize: 29, fontWeight: '800', letterSpacing: -0.8 },
  headerMark: { width: 44, height: 44, borderRadius: 15, backgroundColor: COLORS.pale, alignItems: 'center', justifyContent: 'center' },
  headerMarkText: { color: COLORS.primary, fontWeight: '800', fontSize: 20 },
  summaryCard: { backgroundColor: COLORS.primary, borderRadius: 22, padding: 22, marginBottom: 13 },
  cardLabel: { color: '#d8dcff', fontSize: 10, fontWeight: '700', letterSpacing: 1.4 },
  total: { color: COLORS.white, fontSize: 36, fontWeight: '800', letterSpacing: -1, marginTop: 7 },
  summaryDivider: { height: 1, backgroundColor: '#ffffff35', marginVertical: 19 },
  summaryBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { color: '#d8dcff', fontSize: 11, marginBottom: 5 },
  summaryValue: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  alignRight: { alignItems: 'flex-end' },
  overText: { color: '#ffe4e7' },
  warning: { padding: 13, backgroundColor: '#fff0f1', borderRadius: 12, marginBottom: 16 },
  warningText: { color: COLORS.red, fontWeight: '600', fontSize: 13 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 16, marginBottom: 11 },
  sectionTitle: { color: COLORS.ink, fontWeight: '700', fontSize: 16 },
  sectionHint: { color: COLORS.muted, fontSize: 12 },
  budgetRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  inputWrap: { flex: 1, height: 46, borderRadius: 12, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13 },
  dollarSign: { color: COLORS.muted, fontSize: 15, fontWeight: '600' },
  budgetInput: { flex: 1, padding: 0, marginLeft: 7, fontSize: 14, color: COLORS.ink },
  smallButton: { backgroundColor: COLORS.ink, borderRadius: 12, height: 46, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  smallButtonText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  formCard: { backgroundColor: COLORS.white, borderRadius: 17, padding: 16, borderWidth: 1, borderColor: COLORS.line },
  textInput: { height: 33, fontSize: 14, color: COLORS.ink, padding: 0 },
  formDivider: { height: 1, backgroundColor: COLORS.line, marginVertical: 8 },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 38 },
  amountWrap: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  amountInput: { width: 130, padding: 0, marginLeft: 7, fontSize: 15, color: COLORS.ink },
  formNote: { color: COLORS.muted, fontSize: 11 },
  categoryLabel: { fontSize: 9, letterSpacing: 1, fontWeight: '700', color: COLORS.muted, marginTop: 12, marginBottom: 9 },
  categoryChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { backgroundColor: '#f4f5f8', paddingHorizontal: 11, paddingVertical: 8, borderRadius: 9 },
  chipSelected: { backgroundColor: COLORS.pale },
  chipText: { fontSize: 11, color: '#626d82', fontWeight: '600' },
  chipTextSelected: { color: COLORS.primary },
  addButton: { height: 45, backgroundColor: COLORS.primary, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  addButtonText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  expenseRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
  categoryIcon: { width: 39, height: 39, backgroundColor: COLORS.pale, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  categoryIconText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  expenseInfo: { flex: 1, marginRight: 8 },
  expenseTitle: { color: COLORS.ink, fontSize: 13, fontWeight: '600' },
  expenseMeta: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  expenseAmount: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  editButton: { paddingHorizontal: 7, paddingVertical: 5, marginLeft: 2 },
  editText: { color: COLORS.primary, fontSize: 11, fontWeight: '700' },
  deleteButton: { paddingHorizontal: 8, paddingVertical: 3, marginLeft: 3 },
  deleteText: { color: '#9299a8', fontSize: 20 },
  listDivider: { height: 1, backgroundColor: COLORS.line, marginLeft: 50 },
  categorySummary: { backgroundColor: COLORS.white, borderRadius: 15, paddingHorizontal: 15, borderWidth: 1, borderColor: COLORS.line },
  categorySummaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11 },
  categorySummaryName: { color: COLORS.muted, fontSize: 12 },
  categorySummaryAmount: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  cancelButton: { alignItems: 'center', paddingVertical: 12 },
  cancelText: { color: COLORS.muted, fontSize: 12, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 27, paddingHorizontal: 15, backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.line },
  emptyIcon: { height: 42, width: 42, borderRadius: 14, backgroundColor: COLORS.pale, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  emptyIconText: { color: COLORS.primary, fontSize: 24 },
  emptyTitle: { color: COLORS.ink, fontSize: 14, fontWeight: '700' },
  emptyText: { color: COLORS.muted, textAlign: 'center', fontSize: 11, marginTop: 5, lineHeight: 16 },
  footer: { textAlign: 'center', color: COLORS.muted, fontSize: 10, marginTop: 22 }
});
