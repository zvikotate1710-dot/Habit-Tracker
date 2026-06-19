/* ============================================
   HABITFLOW — app.js
   ============================================ */

// ── State ──────────────────────────────────
let habits = JSON.parse(localStorage.getItem('habitflow_habits') || '[]');
let filter = 'all';
const STREAK_KEY = 'habitflow_streak';
const TODAY_KEY  = 'habitflow_today';

// ── DOM refs ───────────────────────────────
const habitInput   = document.getElementById('habitInput');
const addBtn       = document.getElementById('addBtn');
const taskList     = document.getElementById('taskList');
const emptyState   = document.getElementById('emptyState');
const listFooter   = document.getElementById('listFooter');
const taskCount    = document.getElementById('taskCount');
const ringFill     = document.getElementById('ringFill');
const ringPercent  = document.getElementById('ringPercent');
const statTotal    = document.getElementById('statTotal');
const statDone     = document.getElementById('statDone');
const statLeft     = document.getElementById('statLeft');
const assessBadge  = document.getElementById('assessmentBadge');
const assessMsg    = document.getElementById('assessmentMsg');
const assessBox    = document.getElementById('assessmentBox');
const streakCount  = document.getElementById('streakCount');
const streakDots   = document.getElementById('streakDots');
const quoteText    = document.getElementById('quoteText');
const dayName      = document.getElementById('dayName');
const fullDate     = document.getElementById('fullDate');
const clearDoneBtn = document.getElementById('clearDoneBtn');
const clearAllBtn  = document.getElementById('clearAllBtn');

// ── Quotes ────────────────────────────────
const quotes = [
  '"We are what we repeatedly do. Excellence is not an act, but a habit." — Aristotle',
  '"Small steps every day lead to extraordinary results."',
  '"Motivation gets you started. Habit keeps you going."',
  '"The secret of your future is hidden in your daily routine." — Mike Murdock',
  '"You do not rise to the level of your goals. You fall to the level of your systems." — James Clear',
  '"Consistency is the hallmark of the unimaginative." — Oscar Wilde (stay consistent anyway)',
  '"First forget inspiration. Habit is more dependable." — Octavia Butler',
  '"Discipline is choosing between what you want now and what you want most."',
];

// ── Assessments ───────────────────────────
const assessments = [
  { min: 0,  max: 0,   badge: 'NOT STARTED', color: '#4A5568', msg: 'Add habits to begin your session. Every journey starts with a single step.' },
  { min: 1,  max: 24,  badge: 'JUST BEGUN',  color: '#A0AEC0', msg: 'You\'ve made a start — that matters. Keep going and build momentum.' },
  { min: 25, max: 49,  badge: 'BUILDING',    color: '#7EC8E3', msg: 'Quarter of the way there. Your consistency is beginning to take shape.' },
  { min: 50, max: 74,  badge: 'HALFWAY',     color: '#63B3ED', msg: 'You\'re at the halfway mark — strong effort. Push through to the other side.' },
  { min: 75, max: 99,  badge: 'ALMOST THERE',color: '#68D391', msg: 'So close! Just a few more tasks standing between you and a complete day.' },
  { min: 100,max: 100, badge: '✦ PERFECT DAY',color:'#F6E05E', msg: 'Every single habit done. Today was exactly the kind of day that builds a better version of you.' },
];

// ── Date ──────────────────────────────────
function renderDate() {
  const now  = new Date();
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const mons = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  dayName.textContent  = days[now.getDay()].toUpperCase();
  fullDate.textContent = `${now.getDate()} ${mons[now.getMonth()]} ${now.getFullYear()}`;
}

// ── Save / Load ───────────────────────────
function save() {
  localStorage.setItem('habitflow_habits', JSON.stringify(habits));
}

// ── Add Habit ─────────────────────────────
function addHabit(text) {
  text = text.trim();
  if (!text) return;
  const habit = {
    id:   Date.now(),
    text,
    done: false,
    time: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
  };
  habits.unshift(habit);
  save();
  render();
  habitInput.value = '';
  habitInput.focus();
}

// ── Toggle Done ───────────────────────────
function toggleHabit(id) {
  const h = habits.find(h => h.id === id);
  if (h) { h.done = !h.done; save(); render(); }
}

// ── Delete Habit ──────────────────────────
function deleteHabit(id) {
  habits = habits.filter(h => h.id !== id);
  save();
  render();
}

// ── Clear ─────────────────────────────────
function clearDone() {
  habits = habits.filter(h => !h.done);
  save();
  render();
}
function clearAll() {
  if (habits.length === 0) return;
  if (confirm('Clear all habits for today?')) {
    habits = [];
    save();
    render();
  }
}

// ── Filter ────────────────────────────────
function setFilter(f) {
  filter = f;
  document.querySelectorAll('.tab').forEach(t => {
    t.classList.toggle('active', t.dataset.filter === f);
  });
  render();
}

// ── Progress ──────────────────────────────
function updateProgress() {
  const total  = habits.length;
  const done   = habits.filter(h => h.done).length;
  const left   = total - done;
  const pct    = total === 0 ? 0 : Math.round((done / total) * 100);

  // Ring
  const circumference = 502.65;
  const offset = circumference - (pct / 100) * circumference;
  ringFill.style.strokeDashoffset = offset;
  ringPercent.textContent = pct + '%';

  // Stats
  statTotal.textContent = total;
  statDone.textContent  = done;
  statLeft.textContent  = left;
  taskCount.textContent = `${total} task${total !== 1 ? 's' : ''}`;

  // Assessment
  const tier = assessments.find(a => pct >= a.min && pct <= a.max) || assessments[0];
  assessBadge.textContent         = tier.badge;
  assessBadge.style.color         = tier.color;
  assessBadge.style.borderColor   = tier.color;
  assessMsg.textContent           = tier.msg;
  assessBox.style.borderColor     = total === 0 ? 'var(--border)' : tier.color + '55';
  assessBox.style.animation       = 'fadeMsg 0.4s ease';
  setTimeout(() => { assessBox.style.animation = ''; }, 400);

  // Update streak if 100%
  if (total > 0 && pct === 100) {
    markStreakToday();
  }
}

// ── Render List ───────────────────────────
function render() {
  const filtered = habits.filter(h => {
    if (filter === 'pending')  return !h.done;
    if (filter === 'done')     return h.done;
    return true;
  });

  taskList.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.add('visible');
  } else {
    emptyState.classList.remove('visible');
    filtered.forEach(h => {
      const li = document.createElement('li');
      li.className = `task-item${h.done ? ' done' : ''}`;
      li.dataset.id = h.id;
      li.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${h.done ? 'checked' : ''} aria-label="Mark complete"/>
        <span class="task-text">${escapeHtml(h.text)}</span>
        <span class="task-time">${h.time}</span>
        <button class="task-delete" title="Delete" aria-label="Delete habit">✕</button>
      `;
      taskList.appendChild(li);
    });
  }

  const hasDone = habits.some(h => h.done);
  listFooter.style.display = habits.length > 0 ? 'flex' : 'none';
  clearDoneBtn.style.display = hasDone ? '' : 'none';

  updateProgress();
  renderStreak();
  rotateQuote();
}

// ── Escape HTML ───────────────────────────
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Streak ────────────────────────────────
function getStreakData() {
  return JSON.parse(localStorage.getItem(STREAK_KEY) || '{"days":[],"lastDate":null}');
}

function markStreakToday() {
  const data  = getStreakData();
  const today = todayStr();
  if (data.days[data.days.length - 1] !== today) {
    data.days.push(today);
    if (data.days.length > 7) data.days = data.days.slice(-7);
    data.lastDate = today;
    localStorage.setItem(STREAK_KEY, JSON.stringify(data));
  }
  renderStreak();
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function renderStreak() {
  const data  = getStreakData();
  const days  = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
  const today = new Date();
  streakDots.innerHTML = '';

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dStr   = d.toISOString().split('T')[0];
    const isToday = dStr === todayStr();
    const isDone  = data.days.includes(dStr);

    const dot = document.createElement('div');
    dot.className = `streak-dot${isDone ? ' active' : ''}${isToday && !isDone ? ' today' : ''}`;
    dot.innerHTML = `
      <div class="streak-dot-circle"></div>
      <span class="streak-dot-label">${days[d.getDay()]}</span>
    `;
    streakDots.appendChild(dot);
  }

  const streak = data.days.length;
  streakCount.textContent = `${streak} 🔥`;
}

// ── Quote Rotation ────────────────────────
let lastQuoteIdx = -1;
function rotateQuote() {
  const done = habits.filter(h => h.done).length;
  if (done === 0 && habits.length === 0) {
    quoteText.textContent = quotes[0];
    return;
  }
  const idx = done % quotes.length;
  if (idx !== lastQuoteIdx) {
    quoteText.style.opacity = '0';
    setTimeout(() => {
      quoteText.textContent = `"${quotes[idx].replace(/^"|"$/g,'')}"`;
      quoteText.style.opacity = '1';
    }, 300);
    lastQuoteIdx = idx;
  }
}

// ── Event Delegation (task list) ──────────
taskList.addEventListener('change', e => {
  if (e.target.classList.contains('task-checkbox')) {
    const id = +e.target.closest('.task-item').dataset.id;
    toggleHabit(id);
  }
});
taskList.addEventListener('click', e => {
  if (e.target.classList.contains('task-delete')) {
    const id = +e.target.closest('.task-item').dataset.id;
    deleteHabit(id);
  }
});

// ── Filter Tabs ───────────────────────────
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => setFilter(tab.dataset.filter));
});

// ── Add Habit ─────────────────────────────
addBtn.addEventListener('click', () => addHabit(habitInput.value));
habitInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addHabit(habitInput.value);
});

// ── Clear Buttons ─────────────────────────
clearDoneBtn.addEventListener('click', clearDone);
clearAllBtn.addEventListener('click', clearAll);

// ── Session ───────────────────────────────
function initSession() {
  const raw = localStorage.getItem('habitflow_session');
  if (!raw) return;
  try {
    const session = JSON.parse(raw);
    const bar  = document.getElementById('sessionBar');
    const name = document.getElementById('sessionName');
    if (bar && name) {
      name.textContent = `Hi, ${session.firstName} 👋`;
      bar.style.display = 'flex';
    }
  } catch(e) {}
}
 
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  localStorage.removeItem('habitflow_session');
  window.location.href = 'home.html';
});

// ── Init ──────────────────────────────────
renderDate();
render();
initSession();
