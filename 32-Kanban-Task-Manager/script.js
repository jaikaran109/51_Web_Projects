/* Kanban Task Manager logic */
const STORAGE_KEY = 'kanban-tasks';

const STATUS_LABELS = {
  todo: 'To Do',
  inprogress: 'In Progress',
  done: 'Done',
};

const board = document.getElementById('kanban-board');
const emptyBoard = document.getElementById('empty-board');

const formCard = document.getElementById('form-card');
const formTitle = document.getElementById('form-title');
const taskForm = document.getElementById('task-form');
const taskIdInput = document.getElementById('task-id');
const formSubmit = document.getElementById('form-submit');
const formCancel = document.getElementById('form-cancel');
const formDelete = document.getElementById('form-delete');

const titleInput = document.getElementById('task-title');
const statusSelect = document.getElementById('task-status');
const prioritySelect = document.getElementById('task-priority');
const dueInput = document.getElementById('task-due');
const descInput = document.getElementById('task-desc');

const titleError = document.getElementById('title-error');

const addTaskBtn = document.getElementById('add-task-btn');

let tasks = [];
let editingId = null;

function init() {
  loadTasks();
  renderBoard();

  addTaskBtn.addEventListener('click', openAddForm);
  formCancel.addEventListener('click', cancelEdit);
  taskForm.addEventListener('submit', handleFormSubmit);
  formDelete.addEventListener('click', handleDelete);

  titleInput.addEventListener('input', () => clearError('title'));
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(tasks)) tasks = [];
  } catch (e) {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function clearError(field) {
  if (field === 'title') titleError.textContent = '';
}

function validate() {
  clearError('title');
  if (!titleInput.value.trim()) {
    titleError.textContent = 'Title is required.';
    return false;
  }
  return true;
}

function openAddForm() {
  editingId = null;
  taskIdInput.value = '';
  formTitle.textContent = 'Add Task';
  taskForm.reset();
  prioritySelect.value = 'medium';
  statusSelect.value = 'todo';
  dueInput.value = '';
  formSubmit.textContent = 'Save Task';
  formDelete.classList.add('hidden');
  formCancel.classList.remove('hidden');
  formCard.classList.remove('hidden');
  formCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  titleInput.focus();
}

function cancelEdit() {
  editingId = null;
  taskIdInput.value = '';
  formCard.classList.add('hidden');
  titleError.textContent = '';
}

function handleFormSubmit(e) {
  e.preventDefault();
  if (!validate()) return;

  const task = {
    id: editingId || Date.now().toString(36) + Math.random().toString(36).slice(2),
    title: titleInput.value.trim(),
    description: descInput.value.trim(),
    priority: prioritySelect.value,
    dueDate: dueInput.value,
    status: statusSelect.value,
  };

  if (editingId) {
    tasks = tasks.map(t => (t.id === editingId ? task : t));
  } else {
    tasks.push(task);
  }

  saveTasks();
  renderBoard();
  cancelEdit();
}

function handleDelete() {
  if (!editingId) return;
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== editingId);
  saveTasks();
  renderBoard();
  cancelEdit();
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  editingId = id;
  taskIdInput.value = id;
  titleInput.value = task.title;
  descInput.value = task.description || '';
  prioritySelect.value = task.priority || 'medium';
  dueInput.value = task.dueDate || '';
  statusSelect.value = task.status || 'todo';
  formTitle.textContent = 'Edit Task';
  formSubmit.textContent = 'Save Changes';
  formDelete.classList.remove('hidden');
  formCancel.classList.remove('hidden');
  formCard.classList.remove('hidden');
  formCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  titleInput.focus();
}

function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderBoard();
}

function moveTask(id, newStatus) {
  tasks = tasks.map(t => (t.id === id ? { ...t, status: newStatus } : t));
  saveTasks();
  renderBoard();
}

function getTasksByStatus(status) {
  return tasks.filter(t => t.status === status).sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
}

function isOverdue(task) {
  if (!task.dueDate || task.status === 'done') return false;
  return new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
}

function priorityBadge(priority) {
  return `<span class="priority ${priority}">${escapeHtml(priority.charAt(0).toUpperCase() + priority.slice(1))}</span>`;
}

function dueLabel(task) {
  if (!task.dueDate) return '';
  const overdue = isOverdue(task);
  return `<span class="due ${overdue ? 'overdue' : ''}" title="Due ${escapeHtml(task.dueDate)}">${escapeHtml(task.dueDate)}${overdue ? ' (overdue)' : ''}</span>`;
}
function renderBoard() {
  board.innerHTML = '';
  let total = 0;

  Object.entries(STATUS_LABELS).forEach(([status, label]) => {
    const colTasks = getTasksByStatus(status);
    total += colTasks.length;

    const col = document.createElement('div');
    col.className = `kanban-column col-${status}`;
    col.setAttribute('data-status', status);
    col.setAttribute('aria-label', label + ' column');
    col.setAttribute('role', 'rowgroup');

    col.innerHTML = `
      <div class="column-header">
        <span>${escapeHtml(label)}</span>
        <span class="column-count">${colTasks.length}</span>
      </div>
      <div class="tasks-list" role="row"></div>
    `;

    const list = col.querySelector('.tasks-list');

    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });
    col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain');
      if (id) moveTask(id, status);
    });

    colTasks.forEach(task => {
      const card = document.createElement('div');
      card.className = 'task-card';
      card.setAttribute('draggable', 'true');
      card.setAttribute('data-id', task.id);
      card.setAttribute('role', 'row');
      card.setAttribute('aria-label', `${escapeHtml(task.title)}, ${STATUS_LABELS[task.status]}, priority ${escapeHtml(task.priority)}`);

      card.innerHTML = `
        <div class="task-title">${escapeHtml(task.title)}</div>
        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
        <div class="task-meta">${priorityBadge(task.priority)}${dueLabel(task)}</div>
        <div class="task-actions">
          <button type="button" class="move" aria-label="Move to To Do" onclick="app.moveTask('${escapeAttr(task.id)}', 'todo')">To Do</button>
          <button type="button" class="move" aria-label="Move to In Progress" onclick="app.moveTask('${escapeAttr(task.id)}', 'inprogress')">In Progress</button>
          <button type="button" class="move" aria-label="Move to Done" onclick="app.moveTask('${escapeAttr(task.id)}', 'done')">Done</button>
          <button type="button" class="edit" aria-label="Edit task" onclick="app.editTask('${escapeAttr(task.id)}')">Edit</button>
          <button type="button" class="delete" aria-label="Delete task" onclick="app.deleteTask('${escapeAttr(task.id)}')">Delete</button>
        </div>
      `;

      card.addEventListener('dragstart', (e) => {
        card.classList.add('dragging');
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        document.querySelectorAll('.kanban-column').forEach(c => c.classList.remove('drag-over'));
      });

      list.appendChild(card);
    });

    board.appendChild(col);
  });

  emptyBoard.classList.toggle('hidden', total > 0);
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;" })[c]);
}
function escapeAttr(s) { return String(s == null ? '' : s).replace(/'/g, '&#39;'); }

window.app = { editTask, deleteTask, moveTask };

init();