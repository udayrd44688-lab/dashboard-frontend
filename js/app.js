/*
  app.js - main entry point

  handles top-nav routing, theme toggle, role switching,
  user account management (add/switch/remove), and mobile nav.
*/

(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    AppState.init();
    setupNav();
    setupTheme();
    setupRole();
    setupShortcuts();
    updateUserUI();

    navigateTo(AppState.get('currentPage') || 'dashboard');

    AppState.subscribe((state, changed) => {
      if (changed.includes('role')) {
        updateRoleUI();
        navigateTo(state.currentPage);
      }
      if (changed.includes('theme')) {
        document.documentElement.setAttribute('data-theme', state.theme);
        updateThemeBtn();
        setTimeout(() => navigateTo(state.currentPage), 50);
      }
      if (changed.includes('account')) {
        updateUserUI();
        updateRoleUI();
        updateThemeBtn();
        navigateTo('dashboard');
      }
    });
  });


  // ============== Navigation ==============

  function setupNav() {
    document.querySelectorAll('.topnav__link').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        navigateTo(link.dataset.page);
      });
    });
  }

  window.navigateTo = function(page) {
    AppState.setState({ currentPage: page });

    document.querySelectorAll('.topnav__link').forEach(l => {
      l.classList.toggle('active', l.dataset.page === page);
    });
    document.querySelectorAll('.mobile-nav-link').forEach(l => {
      l.classList.toggle('active', l.dataset.page === page);
    });

    ChartManager.destroyAll();

    switch(page) {
      case 'dashboard': Dashboard.render(); break;
      case 'transactions': Transactions.render(); break;
      case 'insights': Insights.render(); break;
      default: Dashboard.render();
    }
  };


  // ============== Theme ==============

  function setupTheme() {
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const current = AppState.get('theme');
        AppState.setState({ theme: current === 'dark' ? 'light' : 'dark' });
      });
    }
    updateThemeBtn();
  }

  function updateThemeBtn() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const isDark = AppState.get('theme') === 'dark';
    btn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
    btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    if (window.lucide) lucide.createIcons();
  }


  // ============== Role ==============

  function setupRole() {
    const sel = document.getElementById('role-switcher');
    if (sel) {
      sel.value = AppState.get('role');
      sel.addEventListener('change', e => {
        AppState.setState({ role: e.target.value });
      });
    }
    updateRoleUI();
  }

  function updateRoleUI() {
    const sel = document.getElementById('role-switcher');
    if (sel) sel.value = AppState.get('role');
  }


  // ============== User Account UI ==============

  function updateUserUI() {
    const account = AppState.getCurrentAccount();
    const avatar = document.getElementById('user-avatar');
    const name = document.getElementById('user-name');

    if (avatar && account) avatar.textContent = account.avatar || account.name.charAt(0).toUpperCase();
    if (name && account) name.textContent = account.name;
  }

  // opens the account manager modal
  window.openAccountManager = function() {
    const accounts = AppState.getAccounts();
    const current = AppState.getCurrentAccount();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

    overlay.innerHTML = `
      <div class="modal" style="max-width:420px">
        <div class="modal-header">
          <h3>Manage Accounts</h3>
          <button class="btn btn-icon" onclick="this.closest('.modal-overlay').remove()">
            <i data-lucide="x"></i>
          </button>
        </div>
        <div style="padding:16px; display:flex; flex-direction:column; gap:8px;">
          ${accounts.map(a => `
            <div class="account-row ${a.id === current.id ? 'account-row--active' : ''}" data-id="${a.id}">
              <div class="account-row__left" onclick="switchToAccount('${a.id}')">
                <div class="user-avatar" style="width:36px;height:36px;font-size:0.85rem;">${a.avatar || a.name.charAt(0)}</div>
                <span class="account-row__name">${a.name}</span>
                ${a.id === current.id ? '<span class="account-row__badge">Active</span>' : ''}
              </div>
              ${accounts.length > 1 ? `
                <button class="btn btn-icon btn-sm btn-danger" onclick="removeAccount('${a.id}')" title="Remove">
                  <i data-lucide="trash-2"></i>
                </button>
              ` : ''}
            </div>
          `).join('')}
        </div>
        <div style="padding:0 16px 16px; display:flex; gap:8px;">
          <input type="text" id="new-account-name" placeholder="New account name..." 
                 style="flex:1; background:var(--bg-input); border:1px solid var(--border); border-radius:var(--radius-md); padding:8px 12px; font-size:0.87rem; color:var(--text-primary); font-family:inherit;">
          <button class="btn btn-primary" onclick="addNewAccount()">
            <i data-lucide="plus"></i> Add
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    if (window.lucide) lucide.createIcons();
  };

  window.switchToAccount = function(id) {
    AppState.switchAccount(id);
    document.querySelector('.modal-overlay')?.remove();
  };

  window.addNewAccount = function() {
    const input = document.getElementById('new-account-name');
    const name = input?.value.trim();
    if (!name) { input?.focus(); return; }
    AppState.addAccount(name);
    document.querySelector('.modal-overlay')?.remove();
  };

  window.removeAccount = function(id) {
    if (confirm('Remove this account? Their data wont be recoverable.')) {
      AppState.removeAccount(id);
      document.querySelector('.modal-overlay')?.remove();
      openAccountManager(); // re-open to show updated list
    }
  };


  // ============== Keyboard Shortcuts ==============

  function setupShortcuts() {
    document.addEventListener('keydown', e => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch(e.key) {
        case '1': navigateTo('dashboard'); break;
        case '2': navigateTo('transactions'); break;
        case '3': navigateTo('insights'); break;
        case 'd':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            document.getElementById('theme-toggle')?.click();
          }
          break;
      }
    });
  }


  // ============== Mobile ==============

  window.toggleSidebar = function() {
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) overlay.classList.toggle('visible');
  };

  window.closeSidebar = function() {
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) overlay.classList.remove('visible');
  };

})();
