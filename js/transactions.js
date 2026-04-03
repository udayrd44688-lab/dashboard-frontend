/*
  transactions.js - transaction list page
  
  this handles the transactions table, search/filter/sort,
  add/edit modal, and CSV/JSON export. its the biggest 
  module in the app since theres a lot of ui logic here.
  
  the modal is a bit hacky with the currentEditId tracking
  but it works well enough for this scope
*/

const Transactions = (() => {
  let currentEditId = null; // tracks which tx we're editing (null = adding new)

  function render() {
    const container = document.getElementById('page-content');
    const role = AppState.get('role');
    const filters = AppState.get('filters');
    const all = AppState.get('transactions');
    const categories = getUniqueCategories(all);
    const filtered = AppState.getFilteredTransactions();

    container.innerHTML = `
      <div class="transactions-page">
        <div class="page-header">
          <div class="page-header__left">
            <h2 class="page-title">Transactions</h2>
            <span class="page-subtitle">${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}</span>
          </div>
          <div class="page-header__right">
            ${role === 'admin' ? `
              <button id="btn-add-transaction" class="btn btn-primary" onclick="Transactions.openAddModal()">
                <i data-lucide="plus"></i> Add Transaction
              </button>
            ` : ''}
            <button class="btn btn-outline" onclick="Transactions.exportCSV()" title="Export as CSV">
              <i data-lucide="download"></i> CSV
            </button>
            <button class="btn btn-outline" onclick="Transactions.exportJSON()" title="Export as JSON">
              <i data-lucide="file-json"></i> JSON
            </button>
          </div>
        </div>

        <!-- filters -->
        <div class="card filters-bar">
          <div class="filter-group">
            <div class="search-input-wrapper">
              <i data-lucide="search"></i>
              <input type="text" id="tx-search" class="search-input"
                     placeholder="Search by name, category..."
                     value="${filters.search}" oninput="Transactions.onSearch(this.value)">
              ${filters.search ? '<button class="search-clear" onclick="Transactions.clearSearch()"><i data-lucide="x"></i></button>' : ''}
            </div>
          </div>
          <div class="filter-group">
            <select id="tx-category-filter" class="filter-select" onchange="Transactions.onCategoryFilter(this.value)">
              <option value="all" ${filters.category === 'all' ? 'selected' : ''}>All Categories</option>
              ${categories.map(c => `<option value="${c}" ${filters.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
            <select id="tx-type-filter" class="filter-select" onchange="Transactions.onTypeFilter(this.value)">
              <option value="all" ${filters.type === 'all' ? 'selected' : ''}>All Types</option>
              <option value="income" ${filters.type === 'income' ? 'selected' : ''}>Income</option>
              <option value="expense" ${filters.type === 'expense' ? 'selected' : ''}>Expense</option>
            </select>
          </div>
        </div>

        <!-- table -->
        <div class="card transactions-table-container">
          ${filtered.length === 0 ? emptyState() : buildTable(filtered, role, filters)}
        </div>
      </div>

      <!-- modal for adding/editing -->
      <div id="transaction-modal" class="modal-overlay" style="display:none">
        <div class="modal">
          <div class="modal-header">
            <h3 id="modal-title">Add Transaction</h3>
            <button class="btn btn-icon" onclick="Transactions.closeModal()"><i data-lucide="x"></i></button>
          </div>
          <form id="transaction-form" onsubmit="Transactions.handleSubmit(event)">
            <div class="form-grid">
              <div class="form-group">
                <label for="tx-date">Date</label>
                <input type="date" id="tx-date" required>
              </div>
              <div class="form-group">
                <label for="tx-type">Type</label>
                <select id="tx-type" required>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div class="form-group full-width">
                <label for="tx-description">Description</label>
                <input type="text" id="tx-description" placeholder="e.g. Grocery shopping" required>
              </div>
              <div class="form-group">
                <label for="tx-amount">Amount ($)</label>
                <input type="number" id="tx-amount" step="0.01" min="0.01" placeholder="0.00" required>
              </div>
              <div class="form-group">
                <label for="tx-category">Category</label>
                <select id="tx-category" required>
                  ${Object.values(CATEGORIES).map(c => `<option value="${c}">${c}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-ghost" onclick="Transactions.closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" id="modal-submit-btn">Add Transaction</button>
            </div>
          </form>
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function buildTable(transactions, role, filters) {
    // helper to show sort arrow
    const sortIcon = (col) => {
      if (filters.sortBy !== col) return '<i data-lucide="arrow-up-down" class="sort-icon neutral"></i>';
      return filters.sortOrder === 'asc'
        ? '<i data-lucide="arrow-up" class="sort-icon active"></i>'
        : '<i data-lucide="arrow-down" class="sort-icon active"></i>';
    };

    return `
      <table class="transactions-table">
        <thead>
          <tr>
            <th class="sortable" onclick="Transactions.onSort('date')">Date ${sortIcon('date')}</th>
            <th class="sortable" onclick="Transactions.onSort('description')">Description ${sortIcon('description')}</th>
            <th class="sortable" onclick="Transactions.onSort('category')">Category ${sortIcon('category')}</th>
            <th>Type</th>
            <th class="sortable" onclick="Transactions.onSort('amount')">Amount ${sortIcon('amount')}</th>
            ${role === 'admin' ? '<th class="actions-col">Actions</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${transactions.map(t => `
            <tr class="tx-row" data-id="${t.id}">
              <td class="tx-date">${formatDate(t.date)}</td>
              <td class="tx-description">
                <div class="tx-desc-wrapper">
                  <span class="tx-icon-mini" style="background: ${CATEGORY_COLORS[t.category]}18; color: ${CATEGORY_COLORS[t.category]}">
                    <i data-lucide="${CATEGORY_ICONS[t.category] || 'circle'}"></i>
                  </span>
                  ${t.description}
                </div>
              </td>
              <td><span class="category-badge" style="background: ${CATEGORY_COLORS[t.category]}18; color: ${CATEGORY_COLORS[t.category]}">${t.category}</span></td>
              <td><span class="type-badge type-badge--${t.type}">${t.type}</span></td>
              <td class="tx-amount ${t.type === 'income' ? 'positive' : 'negative'}">
                ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
              </td>
              ${role === 'admin' ? `
                <td class="actions-col">
                  <button class="btn btn-icon btn-sm" onclick="Transactions.openEditModal(${t.id})" title="Edit">
                    <i data-lucide="pencil"></i>
                  </button>
                  <button class="btn btn-icon btn-sm btn-danger" onclick="Transactions.deleteTx(${t.id})" title="Delete">
                    <i data-lucide="trash-2"></i>
                  </button>
                </td>
              ` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function emptyState() {
    return `
      <div class="empty-state">
        <div class="empty-state__icon"><i data-lucide="search-x"></i></div>
        <h3>Nothing here</h3>
        <p>Try adjusting your filters or search query</p>
        <button class="btn btn-outline" onclick="Transactions.clearAllFilters()">Clear Filters</button>
      </div>
    `;
  }

  // --- public methods ---
  return {
    render,

    onSearch(val) {
      AppState.setFilter('search', val);
      this.render();
    },

    clearSearch() {
      AppState.setFilter('search', '');
      this.render();
    },

    onCategoryFilter(val) {
      AppState.setFilter('category', val);
      this.render();
    },

    onTypeFilter(val) {
      AppState.setFilter('type', val);
      this.render();
    },

    onSort(col) {
      const f = AppState.get('filters');
      if (f.sortBy === col) {
        // toggle order
        AppState.setFilter('sortOrder', f.sortOrder === 'asc' ? 'desc' : 'asc');
      } else {
        AppState.setFilter('sortBy', col);
        AppState.setFilter('sortOrder', col === 'date' ? 'desc' : 'asc');
      }
      this.render();
    },

    clearAllFilters() {
      AppState.setState({
        filters: { search: '', category: 'all', type: 'all', sortBy: 'date', sortOrder: 'desc' }
      });
      this.render();
    },

    openAddModal() {
      currentEditId = null;
      document.getElementById('modal-title').textContent = 'Add Transaction';
      document.getElementById('modal-submit-btn').textContent = 'Add Transaction';
      document.getElementById('transaction-form').reset();
      // default date to today
      document.getElementById('tx-date').value = new Date().toISOString().split('T')[0];
      document.getElementById('transaction-modal').style.display = 'flex';
    },

    openEditModal(id) {
      currentEditId = id;
      const tx = AppState.get('transactions').find(t => t.id === id);
      if (!tx) return; // shouldnt happen but just in case

      document.getElementById('modal-title').textContent = 'Edit Transaction';
      document.getElementById('modal-submit-btn').textContent = 'Save Changes';
      document.getElementById('tx-date').value = tx.date;
      document.getElementById('tx-description').value = tx.description;
      document.getElementById('tx-amount').value = tx.amount;
      document.getElementById('tx-category').value = tx.category;
      document.getElementById('tx-type').value = tx.type;
      document.getElementById('transaction-modal').style.display = 'flex';
    },

    closeModal() {
      document.getElementById('transaction-modal').style.display = 'none';
      currentEditId = null;
    },

    handleSubmit(e) {
      e.preventDefault();

      const data = {
        date: document.getElementById('tx-date').value,
        description: document.getElementById('tx-description').value,
        amount: parseFloat(document.getElementById('tx-amount').value),
        category: document.getElementById('tx-category').value,
        type: document.getElementById('tx-type').value
      };

      if (currentEditId) {
        AppState.updateTransaction(currentEditId, data);
      } else {
        AppState.addTransaction(data);
      }

      this.closeModal();
      this.render();
    },

    deleteTx(id) {
      if (confirm('Delete this transaction? This cant be undone.')) {
        AppState.deleteTransaction(id);
        this.render();
      }
    },

    // -- export functions --
    
    exportCSV() {
      const data = AppState.getFilteredTransactions();
      if (!data.length) { alert('No transactions to export'); return; }

      const header = 'Date,Description,Amount,Category,Type';
      const rows = data.map(t => 
        `${t.date},"${t.description}",${t.amount},"${t.category}",${t.type}`
      );
      
      downloadFile([header, ...rows].join('\n'), 'transactions.csv', 'text/csv');
    },

    exportJSON() {
      const data = AppState.getFilteredTransactions();
      if (!data.length) { alert('No transactions to export'); return; }
      downloadFile(JSON.stringify(data, null, 2), 'transactions.json', 'application/json');
    }
  };
})();

// generic download helper
function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
