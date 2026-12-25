export function isThisMonth(dateString, now = new Date()) {
  const date = new Date(dateString);
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

export function getMonthlySpent(expenses, now = new Date()) {
  return expenses.filter((item) => isThisMonth(item.date, now)).reduce((sum, item) => sum + item.amount, 0);
}

export function getMonthlySpendingByCategory(expenses, categories, now = new Date()) {
  const totals = Object.fromEntries(categories.map((category) => [category, 0]));
  expenses.filter((item) => isThisMonth(item.date, now)).forEach((item) => {
    if (Object.hasOwn(totals, item.category)) totals[item.category] += item.amount;
  });
  return totals;
}

export function sortNewestFirst(expenses) {
  return [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
}

export function validateExpense(title, amount) {
  const cleanTitle = title.trim();
  const value = Number(amount);
  if (!cleanTitle) return { error: 'title' };
  if (!amount.trim() || !Number.isFinite(value) || value <= 0) return { error: 'amount' };
  return { expense: { title: cleanTitle, amount: value } };
}

export function updateExpense(expenses, id, title, amount, category) {
  const result = validateExpense(title, amount);
  if (result.error) return result;
  if (!expenses.some((item) => item.id === id)) return { error: 'not-found' };
  return {
    expenses: expenses.map((item) => item.id === id
      ? { ...item, ...result.expense, category }
      : item)
  };
}

export function getBudgetStatus(spent, budget) {
  return { remaining: budget - spent, overBudget: budget > 0 && spent > budget };
}
