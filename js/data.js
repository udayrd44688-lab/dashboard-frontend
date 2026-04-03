/*
  data.js
  
  all the mock data lives here. 70 transactions across 6 months.
  i tried to make them feel realistic — like actual stuff someone
  would spend money on. not just "Transaction #1" lol
  
  also has helper functions for calculations. probably could refactor
  some of these but they work fine for now
*/

const CATEGORIES = {
  FOOD: 'Food & Dining',
  TRANSPORT: 'Transport',
  SHOPPING: 'Shopping',
  BILLS: 'Bills & Utilities',
  ENTERTAINMENT: 'Entertainment',
  HEALTH: 'Health & Fitness',
  SALARY: 'Salary',
  FREELANCE: 'Freelance',
  INVESTMENT: 'Investment',
  EDUCATION: 'Education'
};

// icons for each category — using lucide icon names
const CATEGORY_ICONS = {
  [CATEGORIES.FOOD]: 'utensils',
  [CATEGORIES.TRANSPORT]: 'car',
  [CATEGORIES.SHOPPING]: 'shopping-bag',
  [CATEGORIES.BILLS]: 'zap',
  [CATEGORIES.ENTERTAINMENT]: 'film',
  [CATEGORIES.HEALTH]: 'heart-pulse',
  [CATEGORIES.SALARY]: 'briefcase',
  [CATEGORIES.FREELANCE]: 'laptop',
  [CATEGORIES.INVESTMENT]: 'trending-up',
  [CATEGORIES.EDUCATION]: 'book-open'
};

// picked these colors manually trying to make each category
// look distinct. spent way to long on this honestly
const CATEGORY_COLORS = {
  [CATEGORIES.FOOD]: '#fb923c',
  [CATEGORIES.TRANSPORT]: '#60a5fa',
  [CATEGORIES.SHOPPING]: '#f472b6',
  [CATEGORIES.BILLS]: '#fbbf24',
  [CATEGORIES.ENTERTAINMENT]: '#a78bfa',
  [CATEGORIES.HEALTH]: '#34d399',
  [CATEGORIES.SALARY]: '#22d3ee',
  [CATEGORIES.FREELANCE]: '#2dd4bf',
  [CATEGORIES.INVESTMENT]: '#4ade80',
  [CATEGORIES.EDUCATION]: '#818cf8'
};


function generateMockTransactions() {
  // organized by month so its easier to read/update
  const transactions = [
    // ---- Oct 2025 ----
    { id: 1,  date: '2025-10-02', description: 'Monthly Salary',              amount: 5200, category: CATEGORIES.SALARY,        type: 'income' },
    { id: 2,  date: '2025-10-03', description: 'Grocery Store',               amount: 85.40, category: CATEGORIES.FOOD,          type: 'expense' },
    { id: 3,  date: '2025-10-05', description: 'Electric Bill',               amount: 124.00, category: CATEGORIES.BILLS,        type: 'expense' },
    { id: 4,  date: '2025-10-07', description: 'Gas Station',                 amount: 45.00, category: CATEGORIES.TRANSPORT,     type: 'expense' },
    { id: 5,  date: '2025-10-09', description: 'Netflix Subscription',        amount: 15.99, category: CATEGORIES.ENTERTAINMENT, type: 'expense' },
    { id: 6,  date: '2025-10-11', description: 'Freelance Web Project',       amount: 800, category: CATEGORIES.FREELANCE,       type: 'income' },
    { id: 7,  date: '2025-10-13', description: 'New Running Shoes',           amount: 129.99, category: CATEGORIES.SHOPPING,     type: 'expense' },
    { id: 8,  date: '2025-10-15', description: 'Gym Membership',              amount: 49.99, category: CATEGORIES.HEALTH,        type: 'expense' },
    { id: 9,  date: '2025-10-18', description: 'Restaurant Dinner',           amount: 67.50, category: CATEGORIES.FOOD,          type: 'expense' },
    { id: 10, date: '2025-10-22', description: 'Online Course — React',       amount: 29.99, category: CATEGORIES.EDUCATION,     type: 'expense' },
    { id: 11, date: '2025-10-25', description: 'Internet Bill',               amount: 59.99, category: CATEGORIES.BILLS,         type: 'expense' },
    { id: 12, date: '2025-10-28', description: 'Stock Dividend',              amount: 150, category: CATEGORIES.INVESTMENT,       type: 'income' },

    // ---- Nov 2025 ----
    { id: 13, date: '2025-11-01', description: 'Monthly Salary',              amount: 5200, category: CATEGORIES.SALARY,         type: 'income' },
    { id: 14, date: '2025-11-03', description: 'Grocery Shopping',            amount: 112.30, category: CATEGORIES.FOOD,         type: 'expense' },
    { id: 15, date: '2025-11-05', description: 'Uber Rides',                  amount: 34.50, category: CATEGORIES.TRANSPORT,     type: 'expense' },
    { id: 16, date: '2025-11-07', description: 'Movie Tickets',               amount: 28.00, category: CATEGORIES.ENTERTAINMENT, type: 'expense' },
    { id: 17, date: '2025-11-09', description: 'Winter Jacket',               amount: 189.99, category: CATEGORIES.SHOPPING,    type: 'expense' },
    { id: 18, date: '2025-11-12', description: 'Freelance Design Work',       amount: 650, category: CATEGORIES.FREELANCE,       type: 'income' },
    { id: 19, date: '2025-11-14', description: 'Pharmacy',                    amount: 22.50, category: CATEGORIES.HEALTH,        type: 'expense' },
    { id: 20, date: '2025-11-16', description: 'Electric Bill',               amount: 138.00, category: CATEGORIES.BILLS,        type: 'expense' },
    { id: 21, date: '2025-11-19', description: 'Coffee & Pastries',           amount: 18.75, category: CATEGORIES.FOOD,          type: 'expense' },
    { id: 22, date: '2025-11-22', description: 'Bus Pass Monthly',            amount: 75.00, category: CATEGORIES.TRANSPORT,     type: 'expense' },
    { id: 23, date: '2025-11-25', description: 'Spotify Premium',             amount: 10.99, category: CATEGORIES.ENTERTAINMENT, type: 'expense' },
    { id: 24, date: '2025-11-28', description: 'Investment Return',           amount: 320, category: CATEGORIES.INVESTMENT,       type: 'income' },

    // ---- Dec 2025 ---- (holiday season = more spending lol)
    { id: 25, date: '2025-12-01', description: 'Monthly Salary',              amount: 5200, category: CATEGORIES.SALARY,         type: 'income' },
    { id: 26, date: '2025-12-03', description: 'Holiday Grocery',             amount: 195.80, category: CATEGORIES.FOOD,         type: 'expense' },
    { id: 27, date: '2025-12-05', description: 'Christmas Gifts',             amount: 350.00, category: CATEGORIES.SHOPPING,     type: 'expense' },
    { id: 28, date: '2025-12-08', description: 'Heating Bill',                amount: 165.00, category: CATEGORIES.BILLS,        type: 'expense' },
    { id: 29, date: '2025-12-10', description: 'Concert Tickets',             amount: 95.00, category: CATEGORIES.ENTERTAINMENT, type: 'expense' },
    { id: 30, date: '2025-12-12', description: 'Freelance API Project',       amount: 1200, category: CATEGORIES.FREELANCE,      type: 'income' },
    { id: 31, date: '2025-12-15', description: 'Dentist Checkup',             amount: 85.00, category: CATEGORIES.HEALTH,        type: 'expense' },
    { id: 32, date: '2025-12-18', description: 'Taxi to Airport',             amount: 55.00, category: CATEGORIES.TRANSPORT,     type: 'expense' },
    { id: 33, date: '2025-12-20', description: 'Online Workshop',             amount: 49.99, category: CATEGORIES.EDUCATION,     type: 'expense' },
    { id: 34, date: '2025-12-23', description: 'Holiday Dinner Out',          amount: 135.00, category: CATEGORIES.FOOD,         type: 'expense' },
    { id: 35, date: '2025-12-27', description: 'Year-End Bonus',              amount: 2000, category: CATEGORIES.SALARY,         type: 'income' },
    { id: 36, date: '2025-12-30', description: 'Internet Bill',               amount: 59.99, category: CATEGORIES.BILLS,         type: 'expense' },

    // ---- Jan 2026 ---- (got a raise, nice)
    { id: 37, date: '2026-01-02', description: 'Monthly Salary',              amount: 5400, category: CATEGORIES.SALARY,         type: 'income' },
    { id: 38, date: '2026-01-04', description: 'Grocery Store',               amount: 98.60, category: CATEGORIES.FOOD,          type: 'expense' },
    { id: 39, date: '2026-01-06', description: 'Gym Membership',              amount: 49.99, category: CATEGORIES.HEALTH,        type: 'expense' },
    { id: 40, date: '2026-01-08', description: 'Gas Station',                 amount: 52.00, category: CATEGORIES.TRANSPORT,     type: 'expense' },
    { id: 41, date: '2026-01-10', description: 'New Headphones',              amount: 79.99, category: CATEGORIES.SHOPPING,      type: 'expense' },
    { id: 42, date: '2026-01-13', description: 'Freelance Mobile App',        amount: 950, category: CATEGORIES.FREELANCE,       type: 'income' },
    { id: 43, date: '2026-01-15', description: 'Electric Bill',               amount: 142.00, category: CATEGORIES.BILLS,        type: 'expense' },
    { id: 44, date: '2026-01-18', description: 'Sushi Bar',                   amount: 43.50, category: CATEGORIES.FOOD,          type: 'expense' },
    { id: 45, date: '2026-01-21', description: 'Disney+ Annual',              amount: 109.99, category: CATEGORIES.ENTERTAINMENT, type: 'expense' },
    { id: 46, date: '2026-01-24', description: 'Udemy Course Bundle',         amount: 19.99, category: CATEGORIES.EDUCATION,     type: 'expense' },
    { id: 47, date: '2026-01-28', description: 'Dividend Income',             amount: 175, category: CATEGORIES.INVESTMENT,       type: 'income' },

    // ---- Feb 2026 ----
    { id: 48, date: '2026-02-01', description: 'Monthly Salary',              amount: 5400, category: CATEGORIES.SALARY,         type: 'income' },
    { id: 49, date: '2026-02-03', description: 'Valentine Dinner',            amount: 120.00, category: CATEGORIES.FOOD,         type: 'expense' },
    { id: 50, date: '2026-02-05', description: 'Valentine Gift',              amount: 85.00, category: CATEGORIES.SHOPPING,      type: 'expense' },
    { id: 51, date: '2026-02-07', description: 'Uber Rides',                  amount: 28.00, category: CATEGORIES.TRANSPORT,     type: 'expense' },
    { id: 52, date: '2026-02-10', description: 'Water Bill',                  amount: 42.00, category: CATEGORIES.BILLS,         type: 'expense' },
    { id: 53, date: '2026-02-12', description: 'Freelance Logo Design',       amount: 400, category: CATEGORIES.FREELANCE,       type: 'income' },
    { id: 54, date: '2026-02-14', description: 'Gym Supplement',              amount: 34.99, category: CATEGORIES.HEALTH,        type: 'expense' },
    { id: 55, date: '2026-02-17', description: 'Grocery Run',                 amount: 76.20, category: CATEGORIES.FOOD,          type: 'expense' },
    { id: 56, date: '2026-02-20', description: 'Gaming Subscription',         amount: 14.99, category: CATEGORIES.ENTERTAINMENT, type: 'expense' },
    { id: 57, date: '2026-02-23', description: 'Train Tickets',               amount: 62.00, category: CATEGORIES.TRANSPORT,     type: 'expense' },
    { id: 58, date: '2026-02-26', description: 'Stock Market Gain',           amount: 280, category: CATEGORIES.INVESTMENT,       type: 'income' },

    // ---- Mar 2026 ----
    { id: 59, date: '2026-03-01', description: 'Monthly Salary',              amount: 5400, category: CATEGORIES.SALARY,         type: 'income' },
    { id: 60, date: '2026-03-03', description: 'Supermarket',                 amount: 104.50, category: CATEGORIES.FOOD,         type: 'expense' },
    { id: 61, date: '2026-03-05', description: 'Electric Bill',               amount: 118.00, category: CATEGORIES.BILLS,        type: 'expense' },
    { id: 62, date: '2026-03-07', description: 'Parking Fees',                amount: 20.00, category: CATEGORIES.TRANSPORT,     type: 'expense' },
    { id: 63, date: '2026-03-09', description: 'Book Purchase',               amount: 24.99, category: CATEGORIES.EDUCATION,     type: 'expense' },
    { id: 64, date: '2026-03-11', description: 'Freelance Consulting',        amount: 700, category: CATEGORIES.FREELANCE,       type: 'income' },
    { id: 65, date: '2026-03-14', description: 'Spring Wardrobe',             amount: 210.00, category: CATEGORIES.SHOPPING,     type: 'expense' },
    { id: 66, date: '2026-03-16', description: 'Yoga Class Pack',             amount: 89.00, category: CATEGORIES.HEALTH,        type: 'expense' },
    { id: 67, date: '2026-03-19', description: 'Thai Restaurant',             amount: 38.90, category: CATEGORIES.FOOD,          type: 'expense' },
    { id: 68, date: '2026-03-22', description: 'Streaming Bundle',            amount: 24.99, category: CATEGORIES.ENTERTAINMENT, type: 'expense' },
    { id: 69, date: '2026-03-25', description: 'Internet Bill',               amount: 59.99, category: CATEGORIES.BILLS,         type: 'expense' },
    { id: 70, date: '2026-03-28', description: 'Dividend Payout',             amount: 200, category: CATEGORIES.INVESTMENT,       type: 'income' },
  ];

  return transactions;
}


// ============== Helper Functions ==============

// these are used across dashboard, insights, etc

function getTotalIncome(transactions) {
  return transactions.filter(t => t.type === 'income')
                     .reduce((sum, t) => sum + t.amount, 0);
}

function getTotalExpenses(transactions) {
  return transactions.filter(t => t.type === 'expense')
                     .reduce((sum, t) => sum + t.amount, 0);
}

function getBalance(transactions) {
  return getTotalIncome(transactions) - getTotalExpenses(transactions);
}

function getSavingsRate(transactions) {
  const income = getTotalIncome(transactions);
  if (income === 0) return 0; // avoid divide by zero
  return ((income - getTotalExpenses(transactions)) / income) * 100;
}

function getCategoryBreakdown(transactions, type = 'expense') {
  const filtered = transactions.filter(t => t.type === type);
  const breakdown = {};

  filtered.forEach(t => {
    breakdown[t.category] = (breakdown[t.category] || 0) + t.amount;
  });

  // sort by amount descending
  return Object.entries(breakdown)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

function getMonthlyTotals(transactions) {
  const months = {};

  transactions.forEach(t => {
    const monthKey = t.date.substring(0, 7); // yyyy-mm
    if (!months[monthKey]) {
      months[monthKey] = { income: 0, expense: 0 };
    }
    if (t.type === 'income') months[monthKey].income += t.amount;
    else months[monthKey].expense += t.amount;
  });

  return Object.entries(months)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      label: formatMonthLabel(month),
      income: data.income,
      expense: data.expense,
      balance: data.income - data.expense
    }));
}

function getRunningBalance(transactions) {
  const monthly = getMonthlyTotals(transactions);
  let running = 0;
  return monthly.map(m => {
    running += m.balance;
    return { ...m, runningBalance: running };
  });
}

function formatMonthLabel(monthStr) {
  const [year, month] = monthStr.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[parseInt(month) - 1]} ${year}`;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(amount);
}

function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

function getUniqueCategories(transactions) {
  return [...new Set(transactions.map(t => t.category))].sort();
}

function getHighestSpendingCategory(transactions) {
  const breakdown = getCategoryBreakdown(transactions, 'expense');
  return breakdown.length > 0 ? breakdown[0] : null;
}

function getTopExpenses(transactions, count = 5) {
  return transactions
    .filter(t => t.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, count);
}

function getAverageTransaction(transactions, type = 'expense') {
  const filtered = transactions.filter(t => t.type === type);
  if (filtered.length === 0) return 0;
  return filtered.reduce((sum, t) => sum + t.amount, 0) / filtered.length;
}

// simple id generator — just finds max and adds 1
function generateId(transactions) {
  if (transactions.length === 0) return 1;
  return Math.max(...transactions.map(t => t.id)) + 1;
}
