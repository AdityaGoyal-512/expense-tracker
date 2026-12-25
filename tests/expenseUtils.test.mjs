import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBudgetStatus,
  getMonthlySpent,
  getMonthlySpendingByCategory,
  sortNewestFirst,
  updateExpense,
  validateExpense
} from '../expenseUtils.js';

test('expense validation rejects blank titles and missing, invalid, zero, or negative amounts', () => {
  assert.equal(validateExpense('   ', '12').error, 'title');
  for (const amount of ['', 'abc', '0', '-1']) assert.equal(validateExpense('Lunch', amount).error, 'amount');
  assert.deepEqual(validateExpense('  Lunch  ', '12.50').expense, { title: 'Lunch', amount: 12.5 });
});

test('monthly total only includes expenses in the current calendar month', () => {
  const now = new Date(2025, 5, 15, 12);
  const expenses = [
    { amount: 8, date: new Date(2025, 5, 1, 12).toISOString() },
    { amount: 4, date: new Date(2025, 4, 30, 12).toISOString() },
    { amount: 3, date: new Date(2025, 5, 20, 12).toISOString() }
  ];
  assert.equal(getMonthlySpent(expenses, now), 11);
});

test('monthly category totals include each category and ignore expenses from other months', () => {
  const now = new Date(2025, 5, 15, 12);
  const expenses = [
    { amount: 8, category: 'Food', date: new Date(2025, 5, 1, 12).toISOString() },
    { amount: 12, category: 'Food', date: new Date(2025, 5, 2, 12).toISOString() },
    { amount: 20, category: 'Travel', date: new Date(2025, 5, 3, 12).toISOString() },
    { amount: 99, category: 'Bills', date: new Date(2025, 4, 30, 12).toISOString() }
  ];
  assert.deepEqual(getMonthlySpendingByCategory(expenses, ['Food', 'Travel', 'Bills'], now), {
    Food: 20,
    Travel: 20,
    Bills: 0
  });
});

test('editing validates the new values and preserves the expense ID and original date', () => {
  const expenses = [{ id: '1', title: 'Lunch', amount: 10, category: 'Food', date: '2025-06-02T10:00:00.000Z' }];
  assert.equal(updateExpense(expenses, '1', 'Dinner', '0', 'Bills').error, 'amount');
  const result = updateExpense(expenses, '1', 'Dinner', '25', 'Bills');
  assert.deepEqual(result.expenses[0], {
    id: '1',
    title: 'Dinner',
    amount: 25,
    category: 'Bills',
    date: '2025-06-02T10:00:00.000Z'
  });
  assert.equal(expenses[0].title, 'Lunch');
});

test('newest first sorting does not mutate the source list', () => {
  const expenses = [{ id: 'old', date: '2025-01-01' }, { id: 'new', date: '2025-02-01' }];
  assert.deepEqual(sortNewestFirst(expenses).map((item) => item.id), ['new', 'old']);
  assert.equal(expenses[0].id, 'old');
});

test('budget status reports remaining money and warns only when spending exceeds a set budget', () => {
  assert.deepEqual(getBudgetStatus(40, 100), { remaining: 60, overBudget: false });
  assert.deepEqual(getBudgetStatus(110, 100), { remaining: -10, overBudget: true });
  assert.deepEqual(getBudgetStatus(40, 0), { remaining: -40, overBudget: false });
});
