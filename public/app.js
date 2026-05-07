const state = {
  token: localStorage.getItem('todoToken'),
  user: JSON.parse(localStorage.getItem('todoUser') || 'null'),
  view: 'day',
  date: new Date().toISOString().slice(0, 10)
};

const authPanel = document.querySelector('#authPanel');
const dashboard = document.querySelector('#dashboard');
const authMessage = document.querySelector('#authMessage');
const loginForm = document.querySelector('#loginForm');
const registerForm = document.querySelector('#registerForm');
const selectedDate = document.querySelector('#selectedDate');
const taskForm = document.querySelector('#taskForm');
const taskList = document.querySelector('#taskList');
const taskListTitle = document.querySelector('#taskListTitle');
const taskCount = document.querySelector('#taskCount');
const welcomeTitle = document.querySelector('#welcomeTitle');
const progressRing = document.querySelector('#progressRing');
const progressPercent = document.querySelector('#progressPercent');
const progressCopy = document.querySelector('#progressCopy');
const scoreFifty = document.querySelector('#scoreFifty');
const scoreEighty = document.querySelector('#scoreEighty');
const scoreHundred = document.querySelector('#scoreHundred');
const totalScore = document.querySelector('#totalScore');
const progressRows = document.querySelector('#progressRows');

const api = async (path, options = {}) => {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }
  return data;
};

const saveSession = ({ token, user }) => {
  state.token = token;
  state.user = user;
  localStorage.setItem('todoToken', token);
  localStorage.setItem('todoUser', JSON.stringify(user));
};

const clearSession = () => {
  state.token = null;
  state.user = null;
  localStorage.removeItem('todoToken');
  localStorage.removeItem('todoUser');
};

const setMessage = (message = '') => {
  authMessage.textContent = message;
};

const showDashboard = () => {
  authPanel.classList.add('hidden');
  dashboard.classList.remove('hidden');
  welcomeTitle.textContent = `${state.user?.name || 'My'}'s tasks`;
  selectedDate.value = state.date;
  taskForm.elements.dueDate.value = state.date;
  loadDashboard();
};

const showAuth = () => {
  dashboard.classList.add('hidden');
  authPanel.classList.remove('hidden');
};

const formatDate = (dateValue) =>
  new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(dateValue));

const scoreTotal = (scores) => scores.fifty + scores.eighty + scores.hundred;

const renderTasks = (tasks) => {
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  taskListTitle.textContent = state.view === 'day' ? 'Day preview' : 'Month preview';

  if (!tasks.length) {
    taskList.innerHTML = '<div class="empty">No tasks for this preview yet.</div>';
    return;
  }

  taskList.innerHTML = tasks
    .map(
      (task) => `
        <article class="task-card ${task.completed ? 'done' : ''}">
          <input type="checkbox" data-action="toggle" data-id="${task._id}" ${task.completed ? 'checked' : ''} />
          <div>
            <div class="task-title">${escapeHtml(task.title)}</div>
            <div class="task-notes">${escapeHtml(task.notes || 'No notes')}</div>
            <div class="task-date">${formatDate(task.dueDate)}</div>
          </div>
          <button class="delete-button" data-action="delete" data-id="${task._id}" type="button">x</button>
        </article>
      `
    )
    .join('');
};

const renderProgress = (summary) => {
  const today = summary.today;
  const percent = today.completionPercent || 0;
  const degrees = Math.round((percent / 100) * 360);

  progressRing.style.background = `conic-gradient(var(--purple) ${degrees}deg, rgba(135, 88, 255, 0.14) ${degrees}deg)`;
  progressPercent.textContent = `${percent}%`;
  progressCopy.textContent =
    today.totalTasks === 0
      ? 'Add tasks to begin tracking your progress.'
      : `${today.completedTasks} of ${today.totalTasks} tasks completed today.`;

  scoreFifty.textContent = today.scores.fifty;
  scoreEighty.textContent = today.scores.eighty;
  scoreHundred.textContent = today.scores.hundred;
  totalScore.textContent = `${summary.month.totalScore} pts`;

  if (!summary.month.scores.length) {
    progressRows.innerHTML = '<div class="empty">No progress rows yet.</div>';
    return;
  }

  progressRows.innerHTML = summary.month.scores
    .map((row) => {
      const total = scoreTotal(row.scores);
      return `
        <div class="progress-row">
          <strong>${formatDate(row.date)}</strong>
          <div class="mini-bar"><span style="width:${row.completionPercent}%"></span></div>
          <span>${row.completionPercent}% / ${total} pts</span>
        </div>
      `;
    })
    .join('');
};

const loadDashboard = async () => {
  const [tasks, summary] = await Promise.all([
    api(`/api/tasks?view=${state.view}&date=${state.date}`),
    api(`/api/progress/summary?date=${state.date}`)
  ]);

  renderTasks(tasks);
  renderProgress(summary);
};

const escapeHtml = (value) => {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
};

document.querySelectorAll('[data-auth-tab]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-auth-tab]').forEach((tab) => tab.classList.remove('active'));
    button.classList.add('active');
    const isLogin = button.dataset.authTab === 'login';
    loginForm.classList.toggle('hidden', !isLogin);
    registerForm.classList.toggle('hidden', isLogin);
    setMessage();
  });
});

document.querySelectorAll('[data-view]').forEach((button) => {
  button.addEventListener('click', async () => {
    document.querySelectorAll('[data-view]').forEach((viewButton) => viewButton.classList.remove('active'));
    button.classList.add('active');
    state.view = button.dataset.view;
    await loadDashboard();
  });
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage();

  try {
    const payload = Object.fromEntries(new FormData(loginForm));
    const session = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    saveSession(session);
    showDashboard();
  } catch (error) {
    setMessage(error.message);
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage();

  try {
    const payload = Object.fromEntries(new FormData(registerForm));
    const session = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    saveSession(session);
    showDashboard();
  } catch (error) {
    setMessage(error.message);
  }
});

selectedDate.addEventListener('change', async () => {
  state.date = selectedDate.value;
  taskForm.elements.dueDate.value = state.date;
  await loadDashboard();
});

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(taskForm));

  await api('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  taskForm.reset();
  taskForm.elements.dueDate.value = state.date;
  await loadDashboard();
});

taskList.addEventListener('click', async (event) => {
  const target = event.target;
  const id = target.dataset.id;

  if (!id) return;

  if (target.dataset.action === 'toggle') {
    await api(`/api/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: target.checked })
    });
    await loadDashboard();
  }

  if (target.dataset.action === 'delete') {
    await api(`/api/tasks/${id}`, { method: 'DELETE' });
    await loadDashboard();
  }
});

document.querySelector('#logoutButton').addEventListener('click', () => {
  clearSession();
  showAuth();
});

if (state.token && state.user) {
  showDashboard();
} else {
  showAuth();
}
