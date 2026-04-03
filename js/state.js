/*
  state.js - central state management
  
  pub/sub pattern with localStorage persistence.
  now supports multiple user accounts with independent
  transaction data, role, and theme per user.
*/

const AppState = (() => {
  const STORAGE_KEY = 'finDash_state';
  const ACCOUNTS_KEY = 'finDash_accounts';

  // default accounts — each has their own transactions
  const defaultAccounts = [
    { id: 'user_1', name: 'User', avatar: 'U' },
  ];

  const defaultState = {
    transactions: [],
    role: 'admin',
    theme: 'dark',
    currentPage: 'dashboard',
    currentAccount: 'user_1',
    filters: {
      search: '',
      category: 'all',
      type: 'all',
      sortBy: 'date',
      sortOrder: 'desc'
    }
  };

  let state = { ...defaultState };
  let accounts = [...defaultAccounts];
  let listeners = [];

  // load accounts list
  function loadAccounts() {
    try {
      const saved = localStorage.getItem(ACCOUNTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          accounts = parsed;
        }
      }
    } catch(e) {
      console.warn('couldnt load accounts:', e);
    }
  }

  function saveAccounts() {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch(e) {
      console.warn('couldnt save accounts:', e);
    }
  }

  // load state for a specific account
  function loadState(accountId) {
    const key = accountId ? `${STORAGE_KEY}_${accountId}` : STORAGE_KEY;
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        state = {
          ...defaultState,
          ...parsed,
          currentAccount: accountId || 'user_1',
          filters: { ...defaultState.filters, ...(parsed.filters || {}) }
        };
      } else {
        state = { ...defaultState, currentAccount: accountId || 'user_1' };
      }
    } catch(e) {
      console.warn('couldnt load state, using defaults:', e);
      state = { ...defaultState, currentAccount: accountId || 'user_1' };
    }

    if (!state.transactions || state.transactions.length === 0) {
      state.transactions = generateMockTransactions();
    }
  }

  function saveState() {
    const key = `${STORAGE_KEY}_${state.currentAccount}`;
    try {
      localStorage.setItem(key, JSON.stringify({
        transactions: state.transactions,
        role: state.role,
        theme: state.theme
      }));
      // also save which account is active globally
      localStorage.setItem(STORAGE_KEY + '_active', state.currentAccount);
    } catch(e) {
      console.warn('couldnt save state:', e);
    }
  }

  function notify(changedKeys) {
    listeners.forEach(fn => {
      try { fn(state, changedKeys); }
      catch(e) { console.error('listener error:', e); }
    });
  }

  return {
    init() {
      loadAccounts();
      // load last active account
      const lastActive = localStorage.getItem(STORAGE_KEY + '_active') || 'user_1';
      loadState(lastActive);
      document.documentElement.setAttribute('data-theme', state.theme);
      return state;
    },

    getState() { return { ...state }; },
    get(key) { return state[key]; },

    setState(partial) {
      const changed = Object.keys(partial);
      state = { ...state, ...partial };
      saveState();
      notify(changed);
    },

    setFilter(key, value) {
      state.filters = { ...state.filters, [key]: value };
      notify(['filters']);
    },

    subscribe(fn) {
      listeners.push(fn);
      return () => { listeners = listeners.filter(l => l !== fn); };
    },

    // --- Account Management ---

    getAccounts() { return [...accounts]; },

    getCurrentAccount() {
      return accounts.find(a => a.id === state.currentAccount) || accounts[0];
    },

    addAccount(name) {
      const id = 'user_' + Date.now();
      const avatar = name.charAt(0).toUpperCase();
      const newAccount = { id, name, avatar };
      accounts.push(newAccount);
      saveAccounts();
      // switch to the new account
      this.switchAccount(id);
      return newAccount;
    },

    removeAccount(id) {
      if (accounts.length <= 1) return; // cant remove last account
      accounts = accounts.filter(a => a.id !== id);
      saveAccounts();
      // if removing current, switch to first
      if (state.currentAccount === id) {
        this.switchAccount(accounts[0].id);
      }
      notify(['accounts']);
    },

    switchAccount(accountId) {
      if (accountId === state.currentAccount) return;
      saveState(); // save current first
      loadState(accountId);
      document.documentElement.setAttribute('data-theme', state.theme);
      saveState();
      notify(['account', 'transactions', 'role', 'theme']);
    },

    // --- Transaction CRUD ---

    addTransaction(tx) {
      const newTx = { ...tx, id: generateId(state.transactions) };
      state.transactions = [newTx, ...state.transactions];
      saveState();
      notify(['transactions']);
      return newTx;
    },

    updateTransaction(id, updates) {
      state.transactions = state.transactions.map(t =>
        t.id === id ? { ...t, ...updates } : t
      );
      saveState();
      notify(['transactions']);
    },

    deleteTransaction(id) {
      state.transactions = state.transactions.filter(t => t.id !== id);
      saveState();
      notify(['transactions']);
    },

    resetTransactions() {
      state.transactions = generateMockTransactions();
      saveState();
      notify(['transactions']);
    },

    getFilteredTransactions() {
      let result = [...state.transactions];
      const { search, category, type, sortBy, sortOrder } = state.filters;

      if (search) {
        const q = search.toLowerCase();
        result = result.filter(t =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.amount.toString().includes(q)
        );
      }

      if (category !== 'all') result = result.filter(t => t.category === category);
      if (type !== 'all') result = result.filter(t => t.type === type);

      result.sort((a, b) => {
        let cmp = 0;
        switch(sortBy) {
          case 'date': cmp = a.date.localeCompare(b.date); break;
          case 'amount': cmp = a.amount - b.amount; break;
          case 'category': cmp = a.category.localeCompare(b.category); break;
          case 'description': cmp = a.description.localeCompare(b.description); break;
        }
        return sortOrder === 'asc' ? cmp : -cmp;
      });

      return result;
    }
  };
})();
