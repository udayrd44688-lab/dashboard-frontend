/*
  dashboard.js - main overview page
  
  layout (matching reference + user feedback):
  Row 0: Summary cards (Balance, Income, Expenses, Savings Rate) with colored top borders
  Row 1: Balance Trend (line) | Daily Expenses (bar) | Summary (donut)
  Row 2: Daily Transactions (list with initials) | Saving Goal + Quick Stats
*/

const Dashboard = (() => {

  const INITIAL_COLORS = [
    '#7c5cfc', '#22c55e', '#ec4899', '#3b82f6', '#f59e0b',
    '#14b8a6', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'
  ];

  function getInitialColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return INITIAL_COLORS[Math.abs(hash) % INITIAL_COLORS.length];
  }

  function render() {
    const container = document.getElementById('page-content');
    const transactions = AppState.get('transactions');

    const totalIncome = getTotalIncome(transactions);
    const totalExpenses = getTotalExpenses(transactions);
    const balance = getBalance(transactions);
    const savingsRate = getSavingsRate(transactions);
    const categoryBreakdown = getCategoryBreakdown(transactions, 'expense');
    const monthlyTotals = getMonthlyTotals(transactions);

    // date range
    const dates = transactions.map(t => t.date).sort();
    const startDate = formatDate(dates[0]);
    const endDate = formatDate(dates[dates.length - 1]);

    // top 4 categories for donut legend
    const topCats = categoryBreakdown.slice(0, 4);
    const totalCatAmount = categoryBreakdown.reduce((s, c) => s + c.amount, 0);

    // savings goal
    const savingsGoal = 40000;
    const savingsProgress = Math.min((balance / savingsGoal) * 100, 100);

    // quick stats
    const avgExpense = getAverageTransaction(transactions, 'expense');
    const topCategory = getHighestSpendingCategory(transactions);
    const txCount = transactions.length;
    const monthCount = monthlyTotals.length;

    // get user name
    const currentAccount = AppState.getCurrentAccount();
    const userName = currentAccount ? currentAccount.name : 'User';

    container.innerHTML = `
      <div class="dashboard-page">

        <!-- Header -->
        <div class="dash-header">
          <div class="dash-header__left">
            <h1>Dashboard</h1>
            <p>Hi ${userName}, here are your financial stats</p>
          </div>
          <div class="date-pill">
            <span class="date-pill__label">Showing data</span>
            <span class="date-pill__value">${startDate} - ${endDate}</span>
            <span class="date-pill__icon"><i data-lucide="calendar"></i></span>
          </div>
        </div>

        <!-- Summary Cards Row (with colored top borders) -->
        <div class="summary-grid">
          ${summaryCard('Total Balance', balance, 'wallet', 'balance', balance >= 0)}
          ${summaryCard('Total Income', totalIncome, 'trending-up', 'income', true)}
          ${summaryCard('Total Expenses', totalExpenses, 'trending-down', 'expense', false)}
          ${summaryCard('Savings Rate', savingsRate, 'piggy-bank', 'savings', savingsRate >= 0, true)}
        </div>

        <!-- Charts Row: Balance Trend | Daily Expenses | Summary -->
        <div class="dash-grid-top">

          <!-- Balance Trend (renamed from Revenue) -->
          <div class="card">
            <div class="card-header">
              <div class="card-header-info">
                <h3 class="card-title">Balance Trend</h3>
                <span class="card-subtitle">Data from ${startDate}</span>
              </div>
              <button class="btn btn-report" onclick="navigateTo('insights')">View Report</button>
            </div>
            <div class="chart-container">
              <div class="chart-wrap">
                <canvas id="revenueChart"></canvas>
              </div>
            </div>
            <div class="chart-legend-inline">
              <span class="legend-item"><span class="legend-dot" style="background:#22c55e"></span> Income</span>
              <span class="legend-item"><span class="legend-dot" style="background:#8b5cf6"></span> Expense</span>
            </div>
          </div>

          <!-- Daily Expenses -->
          <div class="card">
            <div class="card-header">
              <div class="card-header-info">
                <h3 class="card-title">Daily Expenses</h3>
                <span class="card-subtitle">Data from ${startDate}</span>
              </div>
              <button class="btn btn-report" onclick="navigateTo('transactions')">View Report</button>
            </div>
            <div class="chart-container">
              <div class="chart-wrap">
                <canvas id="expenseBarChart"></canvas>
              </div>
            </div>
            <div class="chart-legend-inline">
              <span class="legend-item"><span class="legend-dot" style="background:#8b5cf6"></span> Expenses</span>
              <span class="legend-item"><span class="legend-dot" style="background:rgba(139,92,246,0.3)"></span> Previous period</span>
            </div>
          </div>

          <!-- Summary Donut -->
          <div class="card">
            <div class="card-header">
              <div class="card-header-info">
                <h3 class="card-title">Summary</h3>
                <span class="card-subtitle">Data from ${startDate}</span>
              </div>
              <button class="btn btn-report" onclick="navigateTo('insights')">View Report</button>
            </div>
            <div class="summary-card-body">
              <div class="donut-wrapper">
                <canvas id="summaryDonut"></canvas>
                <div class="donut-center-text">
                  <div class="donut-center-text__amount">${formatCurrency(totalExpenses)}</div>
                  <div class="donut-center-text__change negative">
                    <i data-lucide="arrow-down"></i> 2.1%
                  </div>
                </div>
              </div>
              <div class="summary-legend">
                ${topCats.map(c => {
                  const pct = ((c.amount / totalCatAmount) * 100).toFixed(0);
                  return `
                    <div class="summary-legend-item">
                      <span class="summary-legend-dot" style="background:${CATEGORY_COLORS[c.category]}"></span>
                      <span class="summary-legend-label">${c.category}</span>
                      <span class="summary-legend-pct">${pct}%</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Row: Transactions | Saving Goal + Quick Stats -->
        <div class="dash-grid-bottom">

          <!-- Daily Transactions -->
          <div class="card tx-list-card">
            <div class="tx-list-header">
              <div>
                <h3 class="card-title">Daily Transactions</h3>
                <span class="tx-list-subtitle">Data from ${startDate}</span>
              </div>
              <button class="btn btn-report" onclick="navigateTo('transactions')">View Report</button>
            </div>
            <div class="tx-list-cols">
              <span>Description</span>
              <span>Date</span>
              <span>Type</span>
              <span style="text-align:right">Amount</span>
            </div>
            <div class="tx-list-rows">
              ${recentTxList(transactions.slice(0, 5))}
            </div>
          </div>

          <!-- Right column -->
          <div style="display:flex; flex-direction:column; gap:16px;">

            <!-- Saving Goal -->
            <div class="card">
              <div class="card-header">
                <div class="card-header-info">
                  <h3 class="card-title">Saving Goal</h3>
                  <span class="card-subtitle">${savingsProgress.toFixed(0)}% Progress</span>
                </div>
                <button class="btn btn-report" onclick="navigateTo('insights')">View Report</button>
              </div>
              <div class="saving-goal-body">
                <div class="saving-goal-amount">
                  <span class="saving-goal-amount__value">${formatCurrency(balance)}</span>
                  <span class="saving-goal-amount__of">of ${formatCurrency(savingsGoal)}</span>
                </div>
                <div class="saving-goal-bar-track">
                  <div class="saving-goal-bar-fill" style="width: ${savingsProgress}%"></div>
                </div>
              </div>
            </div>

            <!-- Quick Stats Card (replaced blog CTA) -->
            <div class="card">
              <div class="card-header">
                <div class="card-header-info">
                  <h3 class="card-title">Quick Stats</h3>
                  <span class="card-subtitle">At a glance</span>
                </div>
              </div>
              <div class="quick-stats-body">
                <div class="quick-stat-row">
                  <div class="quick-stat-icon" style="background:var(--blue-bg);color:var(--blue)">
                    <i data-lucide="receipt"></i>
                  </div>
                  <div class="quick-stat-info">
                    <span class="quick-stat-label">Total Transactions</span>
                    <span class="quick-stat-value">${txCount}</span>
                  </div>
                </div>
                <div class="quick-stat-row">
                  <div class="quick-stat-icon" style="background:var(--red-bg);color:var(--red)">
                    <i data-lucide="flame"></i>
                  </div>
                  <div class="quick-stat-info">
                    <span class="quick-stat-label">Avg. Expense</span>
                    <span class="quick-stat-value">${formatCurrency(avgExpense)}</span>
                  </div>
                </div>
                <div class="quick-stat-row">
                  <div class="quick-stat-icon" style="background:var(--orange-bg);color:var(--orange)">
                    <i data-lucide="crown"></i>
                  </div>
                  <div class="quick-stat-info">
                    <span class="quick-stat-label">Top Category</span>
                    <span class="quick-stat-value">${topCategory ? topCategory.category : 'N/A'}</span>
                  </div>
                </div>
                <div class="quick-stat-row">
                  <div class="quick-stat-icon" style="background:var(--green-bg);color:var(--green)">
                    <i data-lucide="calendar-days"></i>
                  </div>
                  <div class="quick-stat-info">
                    <span class="quick-stat-label">Data Span</span>
                    <span class="quick-stat-value">${monthCount} months</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();

    // animate summary card counters
    animateCounters();

    // render charts
    requestAnimationFrame(() => {
      ChartManager.createRevenueLine('revenueChart', monthlyTotals);
      ChartManager.createExpenseBar('expenseBarChart', monthlyTotals);
      ChartManager.createSummaryDonut('summaryDonut', categoryBreakdown);
    });
  }


  function summaryCard(label, value, icon, variant, isPositive, isPct = false) {
    const display = isPct ? `${value.toFixed(1)}%` : formatCurrency(value);
    const raw = isPct ? value.toFixed(1) : value.toFixed(2);

    return `
      <div class="card summary-card summary-card--${variant}">
        <div class="summary-card__icon">
          <i data-lucide="${icon}"></i>
        </div>
        <div class="summary-card__content">
          <span class="summary-card__label">${label}</span>
          <span class="summary-card__value ${isPositive ? 'positive' : 'negative'}"
                data-target="${raw}" data-is-pct="${isPct}" data-is-currency="${!isPct}">
            ${isPct ? '0%' : '$0.00'}
          </span>
        </div>
        <div class="summary-card__trend ${isPositive ? 'trend-up' : 'trend-down'}">
          <i data-lucide="${isPositive ? 'trending-up' : 'trending-down'}"></i>
        </div>
      </div>
    `;
  }


  function recentTxList(transactions) {
    if (!transactions.length) {
      return '<div class="empty-state"><i data-lucide="inbox"></i><p>No transactions yet</p></div>';
    }

    return transactions.map(t => {
      const initial = t.description.charAt(0).toUpperCase();
      const color = getInitialColor(t.description);
      const shortDate = new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return `
        <div class="tx-list-row">
          <div class="tx-list-desc">
            <span class="tx-initial" style="background:${color}">${initial}</span>
            <span>${t.description}</span>
          </div>
          <span class="tx-list-date">${shortDate}</span>
          <span class="tx-list-type">${t.type === 'income' ? 'Income' : 'Expenses'}</span>
          <span class="tx-list-amount ${t.type === 'income' ? 'positive' : ''}">${formatCurrency(t.amount)}</span>
        </div>
      `;
    }).join('');
  }


  function animateCounters() {
    const els = document.querySelectorAll('.summary-card__value[data-target]');
    els.forEach(el => {
      const target = parseFloat(el.dataset.target);
      const isCurrency = el.dataset.isCurrency === 'true';
      const isPct = el.dataset.isPct === 'true';
      const duration = 1000;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;

        if (isCurrency) el.textContent = formatCurrency(current);
        else if (isPct) el.textContent = `${current.toFixed(1)}%`;

        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  return { render };
})();
