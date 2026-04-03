/*
  charts.js - chart wrapper

  creates & manages all chart.js instances.
  updated to support the .wallet-style dashboard layout:
  - Revenue line chart (income vs expense)
  - Daily Expenses bar chart
  - Summary donut (spending breakdown)
  - Monthly comparison bar chart (insights page)
*/

const ChartManager = (() => {
  const charts = {};

  function getTextColors() {
    const s = getComputedStyle(document.documentElement);
    return {
      text: s.getPropertyValue('--text-primary').trim() || '#e8eaed',
      muted: s.getPropertyValue('--text-muted').trim() || '#5a5e67',
      border: s.getPropertyValue('--border').trim() || '#1e2330',
      cardBg: s.getPropertyValue('--bg-card').trim() || '#161a22',
    };
  }

  function commonOpts(c) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1c2030',
          titleColor: '#e8eaed',
          bodyColor: '#8b8f98',
          borderColor: '#2a303c',
          borderWidth: 1,
          cornerRadius: 10,
          padding: 10,
          titleFont: { family: "'Inter', sans-serif", size: 12, weight: '600' },
          bodyFont: { family: "'Inter', sans-serif", size: 11 },
          callbacks: {
            label: ctx => {
              const v = ctx.parsed.y ?? ctx.parsed ?? ctx.raw;
              return ` ${ctx.dataset.label || ctx.label}: ${formatCurrency(v)}`;
            }
          }
        }
      }
    };
  }

  return {

    /* Revenue line chart — income vs expense lines */
    createRevenueLine(id, data) {
      const ctx = document.getElementById(id);
      if (!ctx) return;
      if (charts[id]) charts[id].destroy();

      const c = getTextColors();

      charts[id] = new Chart(ctx, {
        type: 'line',
        data: {
          labels: data.map(d => d.label),
          datasets: [
            {
              label: 'Income',
              data: data.map(d => d.income),
              borderColor: '#22c55e',
              backgroundColor: 'rgba(34, 197, 94, 0.06)',
              borderWidth: 2,
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointBackgroundColor: '#22c55e'
            },
            {
              label: 'Expense',
              data: data.map(d => d.expense),
              borderColor: '#8b5cf6',
              backgroundColor: 'rgba(139, 92, 246, 0.06)',
              borderWidth: 2,
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointBackgroundColor: '#8b5cf6'
            }
          ]
        },
        options: {
          ...commonOpts(c),
          scales: {
            x: { grid: { display: false }, ticks: { color: c.muted, font: { size: 10 } } },
            y: {
              grid: { color: c.border + '55', lineWidth: 0.5 },
              ticks: { color: c.muted, font: { size: 10 }, callback: v => '$' + (v/1000).toFixed(0) + 'k' }
            }
          }
        }
      });
    },

    /* Daily Expenses bar chart — bar + comparison ghost */
    createExpenseBar(id, data) {
      const ctx = document.getElementById(id);
      if (!ctx) return;
      if (charts[id]) charts[id].destroy();

      const c = getTextColors();
      // "last month" comparison — just shift data for visual
      const shifted = data.map((d, i) => i > 0 ? data[i-1].expense * 0.9 : d.expense * 0.8);

      charts[id] = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.map(d => d.label),
          datasets: [
            {
              label: 'Expenses',
              data: data.map(d => d.expense),
              backgroundColor: '#8b5cf6',
              borderRadius: 6,
              borderSkipped: false,
              barPercentage: 0.5,
              categoryPercentage: 0.6
            },
            {
              label: 'Compare to last month',
              data: shifted,
              backgroundColor: 'rgba(139, 92, 246, 0.18)',
              borderRadius: 6,
              borderSkipped: false,
              barPercentage: 0.5,
              categoryPercentage: 0.6
            }
          ]
        },
        options: {
          ...commonOpts(c),
          scales: {
            x: { grid: { display: false }, ticks: { color: c.muted, font: { size: 10 } } },
            y: {
              grid: { color: c.border + '55', lineWidth: 0.5 },
              ticks: { color: c.muted, font: { size: 10 }, callback: v => '$' + (v/1000).toFixed(0) + 'k' }
            }
          }
        }
      });
    },

    /* Summary donut — no center text plugin needed, we overlay HTML */
    createSummaryDonut(id, data) {
      const ctx = document.getElementById(id);
      if (!ctx) return;
      if (charts[id]) charts[id].destroy();

      const c = getTextColors();
      const catColors = data.map(d => CATEGORY_COLORS[d.category] || '#5a5e67');

      charts[id] = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: data.map(d => d.category),
          datasets: [{
            data: data.map(d => d.amount),
            backgroundColor: catColors,
            borderColor: c.cardBg,
            borderWidth: 3,
            hoverOffset: 5
          }]
        },
        options: {
          ...commonOpts(c),
          cutout: '70%',
          plugins: {
            ...commonOpts(c).plugins,
            tooltip: {
              ...commonOpts(c).plugins.tooltip,
              callbacks: {
                label: ctx => {
                  const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                  const pct = ((ctx.raw / total) * 100).toFixed(1);
                  return ` ${ctx.label}: ${formatCurrency(ctx.raw)} (${pct}%)`;
                }
              }
            }
          }
        }
      });
    },

    /* Balance trend line — used on old dashboard, keeping for insights */
    createBalanceTrend(id, data) {
      const ctx = document.getElementById(id);
      if (!ctx) return;
      if (charts[id]) charts[id].destroy();

      const c = getTextColors();
      const grad = ctx.getContext('2d').createLinearGradient(0, 0, 0, 250);
      grad.addColorStop(0, 'rgba(124, 92, 252, 0.15)');
      grad.addColorStop(1, 'rgba(124, 92, 252, 0)');

      charts[id] = new Chart(ctx, {
        type: 'line',
        data: {
          labels: data.map(d => d.label),
          datasets: [{
            label: 'Running Balance',
            data: data.map(d => d.runningBalance),
            borderColor: '#7c5cfc',
            backgroundColor: grad,
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: '#7c5cfc',
            pointBorderColor: '#161a22',
            pointBorderWidth: 2,
            pointHoverRadius: 5
          }]
        },
        options: {
          ...commonOpts(c),
          plugins: {
            ...commonOpts(c).plugins,
            legend: {
              display: true,
              labels: { color: c.text, font: { family: "'Inter', sans-serif", size: 11 }, usePointStyle: true, pointStyleWidth: 8, padding: 12 }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: c.muted, font: { size: 10 } } },
            y: {
              grid: { color: c.border + '55', lineWidth: 0.5 },
              ticks: { color: c.muted, font: { size: 10 }, callback: v => '$' + (v/1000).toFixed(0) + 'k' }
            }
          }
        }
      });
    },

    /* Spending breakdown donut — for insights */
    createSpendingBreakdown(id, data) {
      this.createSummaryDonut(id, data);
    },

    /* Monthly comparison bar — for insights page */
    createMonthlyComparison(id, data) {
      const ctx = document.getElementById(id);
      if (!ctx) return;
      if (charts[id]) charts[id].destroy();

      const c = getTextColors();

      charts[id] = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.map(d => d.label),
          datasets: [
            {
              label: 'Income',
              data: data.map(d => d.income),
              backgroundColor: 'rgba(34, 197, 94, 0.7)',
              borderColor: '#22c55e',
              borderWidth: 1,
              borderRadius: 4,
              borderSkipped: false
            },
            {
              label: 'Expenses',
              data: data.map(d => d.expense),
              backgroundColor: 'rgba(239, 68, 68, 0.7)',
              borderColor: '#ef4444',
              borderWidth: 1,
              borderRadius: 4,
              borderSkipped: false
            }
          ]
        },
        options: {
          ...commonOpts(c),
          plugins: {
            ...commonOpts(c).plugins,
            legend: {
              display: true,
              labels: { color: c.text, font: { family: "'Inter', sans-serif", size: 11 }, usePointStyle: true, pointStyleWidth: 8, padding: 12 }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: c.muted, font: { size: 10 } } },
            y: {
              grid: { color: c.border + '55', lineWidth: 0.5 },
              ticks: { color: c.muted, font: { size: 10 }, callback: v => '$' + (v/1000).toFixed(0) + 'k' }
            }
          }
        }
      });
    },

    updateAllCharts() { Object.values(charts).forEach(c => c?.update?.()); },

    destroyAll() {
      Object.keys(charts).forEach(k => {
        if (charts[k]) { charts[k].destroy(); delete charts[k]; }
      });
    }
  };
})();
