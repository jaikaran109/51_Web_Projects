/* Expense Tracker logic */
const STORAGE_KEY = 'expense-tracker-transactions';

const form = document.getElementById('txn-form');
const txnIdInput = document.getElementById('txn-id');
const formTitle = document.getElementById('form-title');
const formSubmit = document.getElementById('form-submit');
const formCancel = document.getElementById('form-cancel');

const typeSelect = document.getElementById('txn-type');
const amountInput = document.getElementById('txn-amount');
const descInput = document.getElementById('txn-desc');
const categorySelect = document.getElementById('txn-category');
const dateInput = document.getElementById('txn-date');

const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income-total');
const expenseEl = document.getElementById('expense-total');
const breakdownEl = document.getElementById('breakdown');
const tbody = document.getElementById('transactions-body');
const emptyEl = document.getElementById('transactions-empty');

const filterType = document.getElementById('filter-type');
const searchDesc = document.getElementById('search-desc');
const clearFilters = document.getElementById('clear-filters');

const errorEls = {
  amount: document.getElementById('amount-error'),
  desc: document.getElementById('desc-error'),
  category: document.getElementById('category-error'),
  date: document.getElementById('date-error'),
};

let transactions = [];
let editingId = null;

function init() {
  loadTransactions();
  setTodayDefault();
  render();

  form.addEventListener('submit', handleFormSubmit);
  formCancel.addEventListener('click', cancelEdit);
  filterType.addEventListener('change', render);
  searchDesc.addEventListener('input', render);
  clearFilters.addEventListener('click', clearFilterState);

  amountInput.addEventListener('input', () => clearError('amount'));
  descInput.addEventListener('input', () => clearError('desc'));
  categorySelect.addEventListener('change', () => clearError('category'));
  dateInput.addEventListener('change', () => clearError('date'));
}

function setTodayDefault() {
  const today = new Date().toISOString().split('T')[0];
  if (!dateInput.value) dateInput.value = today;
}

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    transactions = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(transactions)) transactions = [];
  } catch (e) {
    transactions = [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function clearError(field) {
  errorEls[field].textContent = '';
  const input = document.getElementById('txn-' + field);
  if (input) input.setAttribute('aria-invalid', 'false');
}

function showError(field, message) {
  errorEls[field].textContent = message;
  const input = document.getElementById('txn-' + field);
  if (input) input.setAttribute('aria-invalid', 'true');
}

function validate() {
  let valid = true;
  clearError('amount'); clearError('desc'); clearError('category'); clearError('date');

  const amount = parseFloat(amountInput.value);
  const desc = descInput.value.trim();
  const category = categorySelect.value;
  const date = dateInput.value;

  if (!desc) { showError('desc', 'Description is required.'); valid = false; }
  if (!category) { showError('category', 'Please select a category.'); valid = false; }
  if (!date) { showError('date', 'Please select a date.'); valid = false; }

  if (amountInput.value === '' || amountInput.value === null) {
    showError('amount', 'Amount is required.'); valid = false;
  } else if (isNaN(amount) || amount <= 0) {
    showError('amount', 'Enter a valid amount greater than 0.'); valid = false;
  }

  return valid;
}

function handleFormSubmit(e) {
  e.preventDefault();
  if (!validate()) return;

  const txn = {
    id: editingId || Date.now().toString(36) + Math.random().toString(36).slice(2),
    type: typeSelect.value,
    amount: parseFloat(amountInput.value),
    description: descInput.value.trim(),
    category: categorySelect.value,
    date: dateInput.value,
  };

  if (editingId) {
    transactions = transactions.map(t => (t.id === editingId ? txn : t));
  } else {
    transactions.unshift(txn);
  }

  saveTransactions();
  resetForm();
  render();
}

function resetForm() {
  form.reset();
  txnIdInput.value = '';
  editingId = null;
  formTitle.textContent = 'Add Transaction';
  formSubmit.textContent = 'Add Transaction';
  formCancel.classList.add('hidden');
  setTodayDefault();
  clearError('amount'); clearError('desc'); clearError('category'); clearError('date');
}

function cancelEdit() {
  resetForm();
}

function editTransaction(id) {
  const txn = transactions.find(t => t.id === id);
  if (!txn) return;
  editingId = id;
  txnIdInput.value = id;
  typeSelect.value = txn.type;
  amountInput.value = txn.amount;
  descInput.value = txn.description;
  categorySelect.value = txn.category;
  dateInput.value = txn.date;
  formTitle.textContent = 'Edit Transaction';
  formSubmit.textContent = 'Save Changes';
  formCancel.classList.remove('hidden');
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function deleteTransaction(id) {
  if (!confirm('Delete this transaction?')) return;
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions();
  render();
}

function getFiltered() {
  const type = filterType.value;
  const q = searchDesc.value.trim().toLowerCase();
  return transactions.filter(t => {
    const matchType = type === 'all' || t.type === type;
    const matchSearch = !q || t.description.toLowerCase().includes(q);
    return matchType && matchSearch;
  });
}

function computeTotals(list) {
  let income = 0, expense = 0;
  list.forEach(t => {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  });
  return { income, expense, balance: income - expense };
}

function computeBreakdown(list) {
  const map = {};
  list.forEach(t => {
    if (!map[t.category]) map[t.category] = { income: 0, expense: 0 };
    if (t.type === 'income') map[t.category].income += t.amount;
    else map[t.category].expense += t.amount;
  });
  return map;
}

function money(n) {
  return n.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

function render() {
  const list = getFiltered();
  const { income, expense, balance } = computeTotals(transactions);
  const breakdown = computeBreakdown(list);

  balanceEl.textContent = money(balance);
  incomeEl.textContent = money(income);
  expenseEl.textContent = money(expense);

  breakdownEl.innerHTML = '';
  const cats = Object.entries(breakdown);
  if (cats.length === 0) {
    breakdownEl.innerHTML = '<p class="empty">No transactions yet.</p>';
  } else {
    cats.forEach(([cat, vals]) => {
      const net = vals.income - vals.expense;
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `
        <span><strong>${escapeHtml(cat)}</strong></span>
        <span>${money(net)}</span>
      `;
      breakdownEl.appendChild(row);
    });
  }

  tbody.innerHTML = '';
  emptyEl.classList.add('hidden');
  if (list.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }
  list.forEach(t => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Date">${escapeHtml(t.date)}</td>
      <td data-label="Description">${escapeHtml(t.description)}</td>
      <td data-label="Category">${escapeHtml(t.category)}</td>
      <td data-label="Type"><span class="type ${t.type}">${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</span></td>
      <td data-label="Amount">${t.type === 'income' ? '+' : '-'}${money(t.amount)}</td>
      <td data-label="Actions">
        <button class="edit" aria-label="Edit ${escapeHtml(t.description)}" onclick="app.editTransaction('${escapeAttr(t.id)}')">Edit</button>
        <button class="delete" aria-label="Delete ${escapeHtml(t.description)}" onclick="app.deleteTransaction('${escapeAttr(t.id)}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;" })[c]);
}
function escapeAttr(s) { return String(s).replace(/'/g, '&#39;'); }

window.app = { editTransaction, deleteTransaction };

init();
