/**
 * Interactive Client-Side To-Do List App
 * 
 * ARCHITECTURAL DESIGN ANSWERS FOR VIVA/REVIEW:
 * 
 * 1. WHY ARRAY AS SINGLE SOURCE OF TRUTH?
 *    Centralizing application state in a single array (`tasks`) decouples application logic 
 *    from DOM presentation. The UI becomes a pure, deterministic projection of state. 
 *    Filtering, sorting, and persistence operate strictly on state data without DOM query overhead, 
 *    preventing state desynchronization and eliminating bugs where DOM updates don't match data.
 * 
 * 2. WHY EVENT DELEGATION?
 *    Attaching a single click handler to `#task-list` leverages event bubbling to handle 
 *    interactions on all dynamic `<li>` elements (checkboxes, delete buttons). This eliminates 
 *    the need to bind and unbind event listeners on item creation or destruction, preventing 
 *    memory leaks and optimizing application performance.
 */

// Storage Keys
const STORAGE_KEY_TASKS = 'todo_app_tasks';
const STORAGE_KEY_THEME = 'todo_app_theme';

// Application State
let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const filterBtns = document.querySelectorAll('.filter-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

// ==========================================
// PERSISTENCE FUNCTIONS
// ==========================================

/**
 * Loads tasks array from localStorage with fallback to empty array.
 */
function loadFromStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_TASKS);
    tasks = stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to parse tasks from storage:', error);
    tasks = [];
  }
}

/**
 * Persists the current `tasks` array to localStorage.
 */
function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks to storage:', error);
  }
}

// ==========================================
// STATE MUTATION FUNCTIONS
// ==========================================

/**
 * Validates text input, adds a task object, saves, and re-renders.
 * @param {string} text 
 */
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return; // Ignore empty / whitespace-only input

  const newTask = {
    id: crypto.randomUUID(),
    text: trimmed,
    completed: false
  };

  tasks.push(newTask);
  saveToStorage();
  renderTasks();

  taskInput.value = '';
  taskInput.focus();
}

/**
 * Toggles a task's completion status by ID, saves, and re-renders.
 * @param {string} id 
 */
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveToStorage();
    renderTasks();
  }
}

/**
 * Deletes a task by ID, saves, and re-renders.
 * Handles fade-out transition if item element is supplied.
 * @param {string} id 
 * @param {HTMLElement} [itemElement] 
 */
function deleteTask(id, itemElement) {
  if (itemElement) {
    itemElement.classList.add('removing');
    itemElement.addEventListener('transitionend', () => {
      tasks = tasks.filter(t => t.id !== id);
      saveToStorage();
      renderTasks();
    }, { once: true });
  } else {
    tasks = tasks.filter(t => t.id !== id);
    saveToStorage();
    renderTasks();
  }
}

// ==========================================
// THEME MANAGEMENT
// ==========================================

/**
 * Applies selected theme to data-theme attribute on <html> tag.
 * @param {'light'|'dark'} theme 
 */
function applyTheme(theme) {
  if (theme === 'dark') {
    htmlElement.setAttribute('data-theme', 'dark');
    themeToggleBtn.textContent = '🌙';
  } else {
    htmlElement.removeAttribute('data-theme');
    themeToggleBtn.textContent = '☀️';
  }
}

/**
 * Toggles current theme and persists choice to localStorage.
 */
function toggleTheme() {
  const isDark = htmlElement.getAttribute('data-theme') === 'dark';
  const newTheme = isDark ? 'light' : 'dark';
  applyTheme(newTheme);

  try {
    localStorage.setItem(STORAGE_KEY_THEME, newTheme);
  } catch (error) {
    console.error('Failed to save theme preference:', error);
  }
}

/**
 * Loads saved theme preference from localStorage on page initialization.
 */
function loadThemePreference() {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (savedTheme) {
      applyTheme(savedTheme);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }
  } catch {
    applyTheme('light');
  }
}

// ==========================================
// RENDER FUNCTION
// ==========================================

/**
 * Clears and dynamically builds the task list UI based on state & current filter.
 */
function renderTasks() {
  taskList.innerHTML = '';

  // Filter tasks projection
  const filteredTasks = tasks.filter(task => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true; // 'all'
  });

  // Empty state handling
  if (filteredTasks.length === 0) {
    emptyState.classList.remove('hidden');
    emptyState.textContent = tasks.length === 0 ? 'No tasks yet' : `No ${currentFilter} tasks`;
  } else {
    emptyState.classList.add('hidden');
  }

  // Build element tree in memory using DocumentFragment
  const fragment = document.createDocumentFragment();

  filteredTasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark task "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.setAttribute('aria-label', `Delete task "${task.text}"`);
    deleteBtn.innerHTML = '✕';

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);

    fragment.appendChild(li);
  });

  taskList.appendChild(fragment);
}

// ==========================================
// EVENT HANDLING & DELEGATION
// ==========================================

/**
 * Delegated click listener on #task-list to handle checkbox and delete events.
 */
taskList.addEventListener('click', (e) => {
  const taskItem = e.target.closest('.task-item');
  if (!taskItem) return;

  const taskId = taskItem.dataset.id;

  if (e.target.classList.contains('task-checkbox')) {
    toggleTask(taskId);
    return;
  }

  if (e.target.closest('.delete-btn')) {
    deleteTask(taskId, taskItem);
    return;
  }
});

// Add Task handlers
addBtn.addEventListener('click', () => addTask(taskInput.value));

taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addTask(taskInput.value);
  }
});

// Filter Bar handlers
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Theme Toggle handler
themeToggleBtn.addEventListener('click', toggleTheme);

// ==========================================
// PAGE LOAD INITIALIZATION
// ==========================================
loadFromStorage();
loadThemePreference();
renderTasks();
