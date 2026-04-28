const state = {
  todos: JSON.parse(localStorage.getItem('todos') || '[]'),
  filter: 'all',
};

let nextId = state.todos.length > 0 ? Math.max(...state.todos.map(t => t.id)) + 1 : 1;

function save() {
  localStorage.setItem('todos', JSON.stringify(state.todos));
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

function getFiltered() {
  if (state.filter === 'active') return state.todos.filter(t => !t.completed);
  if (state.filter === 'completed') return state.todos.filter(t => t.completed);
  return state.todos;
}

function render() {
  const list = document.getElementById('todo-list');
  const filtered = getFiltered();

  if (filtered.length === 0) {
    list.innerHTML = '<li class="empty-message">タスクがありません</li>';
  } else {
    list.innerHTML = filtered.map(todo => `
      <li class="todo-item${todo.completed ? ' completed' : ''}" data-id="${todo.id}">
        <input type="checkbox" id="cb-${todo.id}" ${todo.completed ? 'checked' : ''}>
        <label for="cb-${todo.id}">${escapeHtml(todo.text)}</label>
        <button class="delete-btn" title="削除">✕</button>
      </li>
    `).join('');
  }

  const remaining = state.todos.filter(t => !t.completed).length;
  document.getElementById('remaining-count').textContent = `${remaining}件残り`;

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === state.filter);
  });
}

function addTodo() {
  const input = document.getElementById('new-todo');
  const text = input.value.trim();
  if (!text) return;

  state.todos.push({ id: nextId++, text, completed: false });
  save();
  render();
  input.value = '';
  input.focus();
}

// チェックボックス・削除ボタン
document.getElementById('todo-list').addEventListener('click', e => {
  const item = e.target.closest('.todo-item');
  if (!item) return;
  const id = parseInt(item.dataset.id);

  if (e.target.type === 'checkbox') {
    const todo = state.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = e.target.checked;
      save();
      render();
    }
  }

  if (e.target.classList.contains('delete-btn')) {
    state.todos = state.todos.filter(t => t.id !== id);
    save();
    render();
  }
});

// ダブルクリックでインライン編集
document.getElementById('todo-list').addEventListener('dblclick', e => {
  const label = e.target.closest('label');
  if (!label) return;

  const item = label.closest('.todo-item');
  const id = parseInt(item.dataset.id);
  const todo = state.todos.find(t => t.id === id);
  if (!todo) return;

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'edit-input';
  editInput.value = todo.text;
  label.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  function finishEdit() {
    const newText = editInput.value.trim();
    if (newText) todo.text = newText;
    save();
    render();
  }

  editInput.addEventListener('blur', finishEdit);
  editInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') finishEdit();
    if (e.key === 'Escape') render();
  });
});

// 追加ボタン・Enterキー
document.getElementById('add-btn').addEventListener('click', addTodo);
document.getElementById('new-todo').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

// フィルター切り替え
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.filter = btn.dataset.filter;
    render();
  });
});

// 完了済みを一括削除
document.getElementById('clear-completed').addEventListener('click', () => {
  state.todos = state.todos.filter(t => !t.completed);
  save();
  render();
});

render();
