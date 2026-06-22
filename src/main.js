import './style.css'

const ITEMS_KEY = 'expense-tracker-items';

function getItems() {
  const stored = localStorage.getItem(ITEMS_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveItems(items) {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

function generateId() {
  return Date.now() + Math.random().toString(36).substr(2, 9);
}

function addItem(name, amount, category) {
  const items = getItems();
  const newItem = {
    id: generateId(),
    name,
    amount: Number(amount),
    category
  };
  items.push(newItem);
  saveItems(items);
  return items;
}

function deleteItem(id) {
  const items = getItems().filter(item => item.id !== id);
  saveItems(items);
  return items;
}

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

function renderApp() {
  const items = getItems();
  const total = calculateTotal(items);

  const app = document.querySelector('#app');
  app.innerHTML = `
    <div class="expense-tracker">
      <h1 class="title">支出管理</h1>
      <div class="total">
        <span class="total-label">合計支出: </span>
        <span class="total-amount">¥${total.toLocaleString()}</span>
      </div>

      <div class="input-form">
        <input type="text" id="name" placeholder="品目名" class="input-field" />
        <input type="number" id="amount" placeholder="金額" class="input-field" min="0" step="any" />
        <input type="text" id="category" placeholder="カテゴリ" class="input-field" />
        <button id="add-btn" class="btn">追加</button>
      </div>

      <div class="items-list">
        ${items.length === 0 ? '<p class="empty-message">まだ登録がありません</p>' : items.map(item => `
          <div class="item" data-id="${item.id}">
            <div class="item-details">
              <span class="item-name">${escapeHtml(item.name)}</span>
              <span class="item-category">${escapeHtml(item.category)}</span>
              <span class="item-amount">¥${item.amount.toLocaleString()}</span>
            </div>
            <button class="delete-btn" data-id="${item.id}">削除</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('add-btn').addEventListener('click', handleAdd);
  const inputs = document.querySelectorAll('.input-field');
  inputs.forEach(input => {
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleAdd();
    });
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      deleteItem(id);
      renderApp();
    });
  });
}

function handleAdd() {
  const nameInput = document.getElementById('name');
  const amountInput = document.getElementById('amount');
  const categoryInput = document.getElementById('category');

  const name = nameInput.value.trim();
  const amount = amountInput.value.trim();
  const category = categoryInput.value.trim();

  if (!name || !amount) {
    alert('品目名と金額は必須です');
    return;
  }

  const amountNum = parseFloat(amount);
  if (isNaN(amountNum) || amountNum < 0) {
    alert('有効な金額を入力してください');
    return;
  }

  addItem(name, amountNum, category);
  nameInput.value = '';
  amountInput.value = '';
  categoryInput.value = '';

  renderApp();
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

document.addEventListener('DOMContentLoaded', renderApp);
