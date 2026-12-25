export function isThisMonth(dateString, now = new Date()) {
  const date = new Date(dateString);
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

export function getMonthlySpent(expenses, now = new Date()) {
  return expenses.filter((item) => isThisMonth(item.date, now)).reduce((sum, item) => sum + item.amount, 0);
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

export function getBudgetStatus(spent, budget) {
  return { remaining: budget - spent, overBudget: budget > 0 && spent > budget };
}
