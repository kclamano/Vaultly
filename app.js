/* ================================================================
   VAULTLY — app.js
   State, Rendering, Local Storage, and Event Logic
================================================================ */

// ─── Category Maps ───────────────────────────────────────────────
const CATEGORIES = {
  income: [
    { value: 'salary',     label: '💼 Salary',      cls: 'cat--salary'    },
    { value: 'freelance',  label: '💻 Freelance',   cls: 'cat--freelance' },
    { value: 'bonus',      label: '🎁 Bonus',       cls: 'cat--bonus'     },
    { value: 'other-inc',  label: '✨ Other',       cls: 'cat--other-inc' },
  ],
  expense: [
    { value: 'food',          label: '🍜 Food',          cls: 'cat--food'          },
    { value: 'transport',     label: '🚗 Transport',     cls: 'cat--transport'     },
    { value: 'housing',       label: '🏠 Housing',       cls: 'cat--housing'       },
    { value: 'health',        label: '❤️ Health',        cls: 'cat--health'        },
    { value: 'shopping',      label: '🛍️ Shopping',     cls: 'cat--shopping'      },
    { value: 'utilities',     label: '💡 Utilities',     cls: 'cat--utilities'     },
    { value: 'entertainment', label: '🎬 Entertainment', cls: 'cat--entertainment' },
    { value: 'other-exp',     label: '📦 Other',         cls: 'cat--other-exp'     },
  ],
};

// Reverse lookup: category value → CSS class
const CAT_CLASS_MAP = {};
[...CATEGORIES.income, ...CATEGORIES.expense].forEach(c => {
  CAT_CLASS_MAP[c.value] = c.cls;
});

// ─── Default mock data ───────────────────────────────────────────
const DEFAULT_TRANSACTIONS = [
  {
    id: 1700000001000, description: 'Monthly Salary',
    amount: 45000, type: 'income', category: 'salary',
    date: '2025-06-01',
  },
  {
    id: 1700000002000, description: 'Freelance Web Project',
    amount: 12500, type: 'income', category: 'freelance',
    date: '2025-06-05',
  },
  {
    id: 1700000003000, description: 'Grocery & Pantry Haul',
    amount: 3200, type: 'expense', category: 'food',
    date: '2025-06-07',
  },
  {
    id: 1700000004000, description: 'Monthly Rent',
    amount: 9500, type: 'expense', category: 'housing',
    date: '2025-06-08',
  },
  {
    id: 1700000005000, description: 'Grab Rides — June',
    amount: 1450, type: 'expense', category: 'transport',
    date: '2025-06-10',
  },
  {
    id: 1700000006000, description: 'Netflix & Spotify',
    amount: 650, type: 'expense', category: 'entertainment',
    date: '2025-06-12',
  },
];

// ─── State ───────────────────────────────────────────────────────
const LS_KEY      = 'vaultly_transactions';
const LS_GOAL_KEY = 'vaultly_goal';
let   balancesHidden = false;

/** Load transactions from localStorage; fall back to mock data */
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_TRANSACTIONS;
  } catch {
    return DEFAULT_TRANSACTIONS;
  }
}

/** Persist current transactions array to localStorage */
function saveState(transactions) {
  localStorage.setItem(LS_KEY, JSON.stringify(transactions));
}

let transactions = loadState();

// ─── Helpers ─────────────────────────────────────────────────────

/**
 * Format a number as Philippine Peso.
 * @param   {number} n
 * @returns {string}  e.g. "₱12,500.00"
 */
function formatPHP(n) {
  return '₱' + Math.abs(n).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Format an ISO date string to a readable label.
 * @param   {string} dateStr  "YYYY-MM-DD"
 * @returns {string}          e.g. "Jun 7, 2025"
 */
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-PH', {
    month: 'short',
    day:   'numeric',
    year:  'numeric',
  });
}

/**
 * Find category metadata by type + value.
 * @param   {string} type   "income" | "expense"
 * @param   {string} value  category slug
 * @returns {object}        { label, cls }
 */
function getCatMeta(type, value) {
  return (CATEGORIES[type] || []).find(c => c.value === value)
      || { label: value, cls: 'cat--other-exp' };
}

/**
 * Sanitize user-supplied strings before injecting into innerHTML.
 * @param   {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str).replace(/[&<>"']/g, m => map[m]);
}

// ─── Rendering ───────────────────────────────────────────────────

/**
 * Master render function.
 * Recalculates all metrics, updates the savings goal ring,
 * and re-renders the transaction ledger.
 */
function render() {
  const totalIncome  = transactions.filter(t => t.type === 'income' ).reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance      = totalIncome - totalExpense;
  const incomeCnt    = transactions.filter(t => t.type === 'income' ).length;
  const expenseCnt   = transactions.filter(t => t.type === 'expense').length;

  // — Metric values —
  const balanceEl = document.getElementById('totalBalance');
  const incomeEl  = document.getElementById('totalIncome');
  const expenseEl = document.getElementById('totalExpenses');

  balanceEl.textContent = formatPHP(balance);
  incomeEl.textContent  = formatPHP(totalIncome);
  expenseEl.textContent = formatPHP(totalExpense);

  // Apply blur if balances are hidden
  [balanceEl, incomeEl, expenseEl].forEach(el =>
    el.classList.toggle('blurred', balancesHidden)
  );

  // — Metric trend labels —
  document.getElementById('balanceTrend').textContent =
    `${transactions.length} total transaction${transactions.length !== 1 ? 's' : ''}`;
  document.getElementById('incomeTrend').textContent  =
    `${incomeCnt} income transaction${incomeCnt !== 1 ? 's' : ''}`;
  document.getElementById('expenseTrend').textContent =
    `${expenseCnt} expense transaction${expenseCnt !== 1 ? 's' : ''}`;

  // — Savings Goal —
  const goalTarget = parseFloat(document.getElementById('goalTarget').value) || 50000;
  const pct        = Math.min(100, Math.max(0, (balance / goalTarget) * 100));
  const remaining  = Math.max(0, goalTarget - balance);

  document.getElementById('goalPct').textContent     = pct.toFixed(0) + '%';
  document.getElementById('goalBalance').textContent = formatPHP(balance);

  // SVG ring: circumference = 2π × r = 2π × 65 ≈ 408.41
  const CIRCUMFERENCE = 2 * Math.PI * 65;
  const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;
  document.getElementById('goalRingFill').style.strokeDashoffset = offset;

  // Remaining copy + colour shift when goal is reached
  const goalReached = remaining === 0;
  document.getElementById('goalRemainingText').textContent = goalReached
    ? '🎉 Congratulations — goal reached!'
    : `${formatPHP(remaining)} remaining to reach your goal`;

  const goalEl = document.getElementById('goalRemaining');
  goalEl.style.borderColor = goalReached ? 'rgba(16,185,129,0.4)'  : 'rgba(124,58,237,0.2)';
  goalEl.style.background  = goalReached ? 'rgba(16,185,129,0.08)' : 'rgba(124,58,237,0.08)';
  document.querySelector('.goal-remaining-dot').style.background = goalReached ? '#10B981' : '';
  document.querySelector('.goal-remaining-text').style.color     = goalReached ? '#34D399' : '';

  // — Ledger —
  renderLedger();

  // — Expense Breakdown —
  renderExpenseBreakdown();
}

/** Render transaction rows sorted newest-first */
function renderLedger() {
  const list  = document.getElementById('ledgerList');
  const count = document.getElementById('ledgerCount');

  count.textContent = `${transactions.length} entr${transactions.length !== 1 ? 'ies' : 'y'}`;

  if (transactions.length === 0) {
    list.innerHTML = `
      <div class="ledger-empty">
        <div class="ledger-empty-icon">💸</div>
        <div class="ledger-empty-title">No transactions yet</div>
        <div class="ledger-empty-sub">Add your first income or expense above to get started.</div>
      </div>`;
    return;
  }

  // Sort: newest first (by timestamp ID)
  const sorted = [...transactions].sort((a, b) => b.id - a.id);

  list.innerHTML = sorted.map(tx => {
    const cat      = getCatMeta(tx.type, tx.category);
    const isIncome = tx.type === 'income';
    const sign     = isIncome ? '+' : '−';
    const amtClass = isIncome ? 'ledger-amount--income' : 'ledger-amount--expense';

    return `
      <li class="ledger-item" data-id="${tx.id}">
        <div class="ledger-icon ${CAT_CLASS_MAP[tx.category] || ''}">
          ${cat.label.split(' ')[0]}
        </div>
        <div class="ledger-info">
          <div class="ledger-desc">${escapeHTML(tx.description)}</div>
          <div class="ledger-meta">
            <span class="ledger-category ${CAT_CLASS_MAP[tx.category] || ''}">
              ${cat.label.split(' ').slice(1).join(' ')}
            </span>
            <span class="ledger-date">${formatDate(tx.date)}</span>
          </div>
        </div>
        <div class="ledger-right">
          <span class="ledger-amount ${amtClass}">
            ${sign}${formatPHP(tx.amount)}
          </span>
          <button
            class="ledger-delete"
            aria-label="Delete transaction: ${escapeHTML(tx.description)}"
            onclick="deleteTransaction(${tx.id})"
          >
            <svg viewBox="0 0 24 24">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14H6L5 6"/>
              <path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>
      </li>`;
  }).join('');
}

// ─── Expense Breakdown ───────────────────────────────────────────

/**
 * Group expense transactions by category, then render each as a
 * labelled row with a proportional bar and percentage inside
 * #categoryBreakdownList.
 */
function renderExpenseBreakdown() {
  const list = document.getElementById('categoryBreakdownList');
  if (!list) return; // guard: element must exist in the HTML

  const expenses = transactions.filter(t => t.type === 'expense');

  // Empty state
  if (expenses.length === 0) {
    list.innerHTML = `
      <div class="breakdown-empty">
        <div class="breakdown-empty-icon">📊</div>
        <div class="breakdown-empty-title">No expense data yet</div>
        <div class="breakdown-empty-sub">Add an expense transaction to see your breakdown.</div>
      </div>`;
    return;
  }

  // Aggregate: { categoryValue → totalAmount }
  const totals = {};
  expenses.forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });

  const grandTotal = expenses.reduce((s, t) => s + t.amount, 0);

  // Sort descending by spend amount so the biggest category leads
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  // One colour per category bar — pull the computed text colour from the
  // existing category chip classes via a throwaway element so we stay DRY.
  function getBarColor(catValue) {
    const cls = CAT_CLASS_MAP[catValue];
    if (!cls) return 'var(--rose)';
    // Create a temp element, read its computed colour, then discard it
    const tmp = document.createElement('span');
    tmp.className = cls;
    tmp.style.cssText = 'position:absolute;visibility:hidden;';
    document.body.appendChild(tmp);
    const color = getComputedStyle(tmp).color;
    document.body.removeChild(tmp);
    return color || 'var(--rose)';
  }

  list.innerHTML = sorted.map(([catValue, amount]) => {
    const meta    = getCatMeta('expense', catValue);
    const emoji   = meta.label.split(' ')[0];
    const label   = meta.label.split(' ').slice(1).join(' ');
    const cls     = CAT_CLASS_MAP[catValue] || 'cat--other-exp';
    const pct     = grandTotal > 0 ? (amount / grandTotal) * 100 : 0;
    const barColor = getBarColor(catValue);

    return `
      <li class="breakdown-item">
        <div class="breakdown-row">
          <div class="breakdown-icon ${cls}">${emoji}</div>
          <span class="breakdown-label">${escapeHTML(label)}</span>
          <div class="breakdown-right">
            <span class="breakdown-amount">${formatPHP(amount)}</span>
            <span class="breakdown-pct">${pct.toFixed(1)}%</span>
          </div>
        </div>
        <div class="breakdown-bar-track">
          <div
            class="breakdown-bar-fill"
            style="width:${pct.toFixed(2)}%; --bar-color:${barColor};"
            role="progressbar"
            aria-valuenow="${pct.toFixed(0)}"
            aria-valuemin="0"
            aria-valuemax="100"
          ></div>
        </div>
      </li>`;
  }).join('');
}

// ─── Toast ───────────────────────────────────────────────────────
let toastTimer = null;

/**
 * Show a transient toast notification.
 * @param {string}                        message
 * @param {'success' | 'error' | 'info'}  type
 */
function showToast(message, type = 'success') {
  const toast  = document.getElementById('toast');
  const dot    = document.getElementById('toastDot');
  const msgEl  = document.getElementById('toastMsg');
  const colors = { success: '#10B981', error: '#F43F5E', info: '#7C3AED' };

  dot.style.background = colors[type] || colors.info;
  msgEl.textContent    = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

// ─── Category Selector ───────────────────────────────────────────

/** Rebuild the category <select> options based on the active type. */
function updateCategoryOptions() {
  const type   = document.getElementById('type').value;
  const catSel = document.getElementById('category');
  const cats   = CATEGORIES[type] || [];

  catSel.innerHTML = cats.map(c =>
    `<option value="${c.value}">${c.label}</option>`
  ).join('');
}

// ─── Form Submission ─────────────────────────────────────────────

/** Validate, build, and persist a new transaction from form input. */
function handleFormSubmit(e) {
  e.preventDefault();

  const descEl  = document.getElementById('desc');
  const amtEl   = document.getElementById('amount');
  const dateEl  = document.getElementById('txDate');
  const typeEl  = document.getElementById('type');
  const catEl   = document.getElementById('category');

  // Inline validation helper
  let valid = true;
  function setError(groupId, hasError) {
    document.getElementById(groupId).classList.toggle('has-error', hasError);
    if (hasError) valid = false;
  }

  setError('group-desc',   !descEl.value.trim());
  setError('group-amount', !amtEl.value || parseFloat(amtEl.value) <= 0);
  setError('group-date',   !dateEl.value);

  if (!valid) {
    showToast('Please fix the highlighted fields.', 'error');
    return;
  }

  // Build the transaction object
  const tx = {
    id:          Date.now(),
    description: descEl.value.trim(),
    amount:      parseFloat(parseFloat(amtEl.value).toFixed(2)),
    type:        typeEl.value,
    category:    catEl.value,
    date:        dateEl.value,
  };

  // Prepend so new items appear at the top of the sorted ledger
  transactions.unshift(tx);
  saveState(transactions);
  render();

  // Reset only description + amount; keep type, category, and date for convenience
  descEl.value = '';
  amtEl.value  = '';

  // Clear any lingering error states
  ['group-desc', 'group-amount', 'group-date'].forEach(id =>
    document.getElementById(id).classList.remove('has-error')
  );

  showToast(`"${tx.description}" added successfully.`, 'success');
}

// ─── Delete Transaction ──────────────────────────────────────────

/**
 * Animate a row out then remove the transaction from state.
 * Exposed on window so ledger row inline onclick can call it.
 * @param {number} id  Transaction timestamp ID
 */
function deleteTransaction(id) {
  const item = document.querySelector(`.ledger-item[data-id="${id}"]`);
  if (item) {
    item.classList.add('removing');
    setTimeout(() => {
      transactions = transactions.filter(t => t.id !== id);
      saveState(transactions);
      render();
      showToast('Transaction removed.', 'info');
    }, 300);
  }
}

// Expose for inline onclick handlers in rendered ledger rows
window.deleteTransaction = deleteTransaction;

// ─── Toggle Balance Visibility ───────────────────────────────────
document.getElementById('toggleBtn').addEventListener('click', () => {
  balancesHidden = !balancesHidden;

  const label = document.getElementById('toggleLabel');
  const icon  = document.getElementById('toggleIcon');

  if (balancesHidden) {
    label.textContent = 'Show Balances';
    // Swap to eye-off SVG paths
    icon.innerHTML = `
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>`;
  } else {
    label.textContent = 'Hide Balances';
    // Swap back to eye SVG paths
    icon.innerHTML = `
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>`;
  }

  render();
});

// ─── Goal Target Live Update ─────────────────────────────────────
document.getElementById('goalTarget').addEventListener('input', () => {
  const val = parseFloat(document.getElementById('goalTarget').value);
  if (!isNaN(val) && val > 0) {
    localStorage.setItem(LS_GOAL_KEY, val);
    render();
  }
});

// Restore previously saved goal target on boot
const savedGoal = localStorage.getItem(LS_GOAL_KEY);
if (savedGoal) document.getElementById('goalTarget').value = savedGoal;

// ─── Form Event Bindings ─────────────────────────────────────────
document.getElementById('type').addEventListener('change', updateCategoryOptions);
document.getElementById('transactionForm').addEventListener('submit', handleFormSubmit);

// Clear per-field error states on any input change
['desc', 'amount', 'txDate'].forEach((fieldId, i) => {
  const groupIds = ['group-desc', 'group-amount', 'group-date'];
  document.getElementById(fieldId).addEventListener('input', () => {
    document.getElementById(groupIds[i]).classList.remove('has-error');
  });
});

// ─── Initialization ──────────────────────────────────────────────

// Pre-fill date input with today's date
const today = new Date().toISOString().split('T')[0];
document.getElementById('txDate').value = today;

// Populate category dropdown for the default type
updateCategoryOptions();

// Kick off the first render
render();
