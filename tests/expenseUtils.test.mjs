import test from 'node:test';
import assert from 'node:assert/strict';
import { getBudgetStatus, getMonthlySpent, sortNewestFirst, validateExpense } from '../expenseUtils.js';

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
