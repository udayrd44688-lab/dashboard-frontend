/*
  insights.js - analytics page
  
  updated to match dshboard design language:
  - same card-header pattern with View Report buttons
  - chart legend inline
  - consistent metric card styling  
  - "Balance Trend" chart included for context
*/

const Insights = (() => {

  function render() {
    const container = document.getElementById('page-content');
    const transactions = AppState.get('transactions');

    const expenseBreakdown = getCategoryBreakdown(transactions, 'expense');
    const monthlyData = getMonthlyTotals(transactions);
    const balanceData = getRunningBalance(transactions);
    const topExpenses = getTopExpenses(transactions, 5);
    const highestCat = getHighestSpendingCategory(transactions);
    const avgExpense = getAverageTransaction(transactions, 'expense');
    const totalIncome = getTotalIncome(transactions);
    const totalExpenses = getTotalExpenses(transactions);
    const totalBalance = getBalance(transactions);
    const savingsRate = getSavingsRate(transactions);

    let momChange = null;
    if (monthlyData.length >= 2) {
      const last = monthlyData[monthlyData.length - 1].expense;
      const prev = monthlyData[monthlyData.length - 2].expense;
      if (prev > 0) momChange = ((last - prev) / prev * 100).toFixed(1);
    }

    const expenseRatio = totalIncome > 0 
      ? (totalExpenses / totalIncome * 100).toFixed(1) 
      : 0;

    // date range for subtitles
    const dates = transactions.map(t => t.date).sort();
    const startDate = formatDate(dates[0]);
    const endDate = formatDate(dates[dates.length - 1]);

    container.innerHTML = `
      <div class="insights-page">

        <!-- Page Header — matching dashboard style -->
        <div class="dash-header">
          <div class="dash-header__left">
            <h1>Analytics</h1>
            <p>Your financial patterns at a glance</p>
          </div>
          <div class="date-pill">
            <span class="date-pill__label">Period</span>
            <span class="date-pill__value">${startDate} - ${endDate}</span>
            <span class="date-pill__icon"><i data-lucide="calendar"></i></span>
          </div>
        </div>

        <!-- Summary Cards — same row as dashboard -->
        <div class="summary-grid">
          ${summaryCard('Total Balance', totalBalance, 'wallet', 'balance', totalBalance >= 0)}
          ${summaryCard('Total Income', totalIncome, 'trending-up', 'income', true)}
          ${summaryCard('Total Expenses', totalExpenses, 'trending-down', 'expense', false)}
          ${summaryCard('Savings Rate', savingsRate, 'piggy-bank', 'savings', savingsRate >= 0, true)}
        </div>

        <!-- Metric Cards -->
        <div class="insights-metrics-grid">
          ${metricCard(
            'Highest Spending',
            highestCat ? highestCat.category : '—',
            highestCat ? formatCurrency(highestCat.amount) : '$0',
            CATEGORY_ICONS[highestCat?.category] || 'alert-circle',
            CATEGORY_COLORS[highestCat?.category] || '#6b7280'
          )}
          ${metricCard(
            'Month-over-Month',
            momChange !== null ? `${momChange > 0 ? '+' : ''}${momChange}%` : '—',
            momChange !== null ? (momChange > 0 ? 'Spending went up' : 'Spending went down') : 'Need more data',
            momChange !== null && momChange > 0 ? 'trending-up' : 'trending-down',
            momChange !== null && momChange > 0 ? '#fb7185' : '#34d399'
          )}
          ${metricCard(
            'Avg. Expense',
            formatCurrency(avgExpense),
            'Per transaction',
            'calculator',
            '#a78bfa'
          )}
          ${metricCard(
            'Expense Ratio',
            `${expenseRatio}%`,
            'Of total income spent',
            'pie-chart',
            parseFloat(expenseRatio) > 80 ? '#fb7185' : '#34d399'
          )}
        </div>

        <!-- Charts Row: Monthly Comparison + Balance Trend -->
        <div class="charts-grid">
          <div class="card">
            <div class="card-header">
              <div class="card-header-info">
                <h3 class="card-title">Monthly Income vs Expenses</h3>
                <span class="card-subtitle">6-month comparison</span>
              </div>
              <button class="btn btn-report" onclick="navigateTo('transactions')">View Report</button>
            </div>
            <div class="chart-container chart-container--lg">
              <div class="chart-wrap">
                <canvas id="monthlyComparisonChart"></canvas>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div class="card-header-info">
                <h3 class="card-title">Balance Trend</h3>
                <span class="card-subtitle">Running balance over time</span>
              </div>
            </div>
            <div class="chart-container chart-container--lg">
              <div class="chart-wrap">
                <canvas id="balanceTrendChart"></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- Two column: Top 5 Expenses | Category Breakdown -->
        <div class="insights-two-col">
          <div class="card">
            <div class="card-header">
              <div class="card-header-info">
                <h3 class="card-title">Top 5 Largest Expenses</h3>
                <span class="card-subtitle">Biggest single transactions</span>
              </div>
              <button class="btn btn-report" onclick="navigateTo('transactions')">View Report</button>
            </div>
            <div class="top-expenses-list">
              ${topExpenses.length === 0 
                ? '<div class="empty-state"><p>No expenses yet</p></div>'
                : topExpenses.map((t, i) => `
                    <div class="top-expense-item">
                      <span class="top-expense-rank">#${i + 1}</span>
                      <div class="top-expense-icon" style="background: ${CATEGORY_COLORS[t.category]}18; color: ${CATEGORY_COLORS[t.category]}">
                        <i data-lucide="${CATEGORY_ICONS[t.category] || 'circle'}"></i>
                      </div>
                      <div class="top-expense-details">
                        <span class="top-expense-desc">${t.description}</span>
                        <span class="top-expense-date">${formatDate(t.date)} · ${t.category}</span>
                      </div>
                      <span class="top-expense-amount negative">${formatCurrency(t.amount)}</span>
                    </div>
                  `).join('')
              }
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div class="card-header-info">
                <h3 class="card-title">Category Breakdown</h3>
                <span class="card-subtitle">Where your money goes</span>
              </div>
            </div>
            <div class="category-breakdown-list">
              ${expenseBreakdown.length === 0 
                ? '<div class="empty-state"><p>No data to show</p></div>'
                : expenseBreakdown.map(item => {
                    const pct = (item.amount / totalExpenses * 100).toFixed(1);
                    return `
                      <div class="category-bar-item">
                        <div class="category-bar-header">
                          <div class="category-bar-label">
                            <span class="category-dot" style="background: ${CATEGORY_COLORS[item.category]}"></span>
                            ${item.category}
                          </div>
                          <span class="category-bar-value">${formatCurrency(item.amount)} <span class="category-pct">(${pct}%)</span></span>
                        </div>
                        <div class="category-bar-track">
                          <div class="category-bar-fill" style="width: ${pct}%; background: ${CATEGORY_COLORS[item.category]}"></div>
                        </div>
                      </div>
                    `;
                  }).join('')
              }
            </div>
          </div>
        </div>

        <!-- Monthly Summary Table -->
        <div class="card">
          <div class="card-header">
            <div class="card-header-info">
              <h3 class="card-title">Monthly Summary</h3>
              <span class="card-subtitle">Income, expenses, and net balance by month</span>
            </div>
          </div>
          <div class="monthly-summary-table-wrapper">
            <table class="transactions-table monthly-summary-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Income</th>
                  <th>Expenses</th>
                  <th>Net</th>
                </tr>
              </thead>
              <tbody>
                ${monthlyData.map(m => `
                  <tr>
                    <td>${m.label}</td>
                    <td class="positive">${formatCurrency(m.income)}</td>
                    <td class="negative">${formatCurrency(m.expense)}</td>
                    <td class="${m.balance >= 0 ? 'positive' : 'negative'}">${m.balance >= 0 ? '+' : ''}${formatCurrency(m.balance)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons();

    requestAnimationFrame(() => {
      ChartManager.createMonthlyComparison('monthlyComparisonChart', monthlyData);
      ChartManager.createBalanceTrend('balanceTrendChart', balanceData);
    });
  }


  function summaryCard(label, value, icon, variant, isPositive, isPct = false) {
    const display = isPct ? `${value.toFixed(1)}%` : formatCurrency(value);
    return `
      <div class="card summary-card summary-card--${variant}">
        <div class="summary-card__icon">
          <i data-lucide="${icon}"></i>
        </div>
        <div class="summary-card__content">
          <span class="summary-card__label">${label}</span>
          <span class="summary-card__value ${isPositive ? 'positive' : 'negative'}">${display}</span>
        </div>
        <div class="summary-card__trend ${isPositive ? 'trend-up' : 'trend-down'}">
          <i data-lucide="${isPositive ? 'trending-up' : 'trending-down'}"></i>
        </div>
      </div>
    `;
  }


  function metricCard(title, value, subtitle, icon, color) {
    return `
      <div class="card insight-metric-card">
        <div class="insight-metric-icon" style="background: ${color}18; color: ${color}">
          <i data-lucide="${icon}"></i>
        </div>
        <div class="insight-metric-content">
          <span class="insight-metric-title">${title}</span>
          <span class="insight-metric-value" style="color: ${color}">${value}</span>
          <span class="insight-metric-subtitle">${subtitle}</span>
        </div>
      </div>
    `;
  }

  return { render };
})();
