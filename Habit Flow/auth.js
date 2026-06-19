/* ============================================
   HABITFLOW — auth.js
   Handles registration, login, forgot password
   ============================================ */

const USERS_KEY = 'habitflow_users';
const SESSION_KEY = 'habitflow_session';

// ── Helpers ───────────────────────────────
function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, username: user.username, firstName: user.firstName }));
}
function isLoggedIn() {
  return !!localStorage.getItem(SESSION_KEY);
}

function showAlert(elId, msg, type = 'error') {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = msg;
  el.className = `form-alert ${type} visible`;
}
function hideAlert(elId) {
  const el = document.getElementById(elId);
  if (el) el.className = 'form-alert';
}

function setError(inputId, errId, show) {
  const inp = document.getElementById(inputId);
  const err = document.getElementById(errId);
  if (!inp || !err) return;
  inp.classList.toggle('error', show);
  err.classList.toggle('visible', show);
}
function clearErrors(...pairs) {
  pairs.forEach(([inp, err]) => setError(inp, err, false));
}

// ── Password toggle ────────────────────────
function initPasswordToggle(toggleId, inputId) {
  const btn = document.getElementById(toggleId);
  const inp = document.getElementById(inputId);
  if (!btn || !inp) return;
  btn.addEventListener('click', () => {
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    btn.textContent = show ? 'HIDE' : 'SHOW';
  });
}

// ── Password strength ──────────────────────
function checkStrength(pw) {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = ['', '#FC8181', '#F6E05E', '#7EC8E3', '#48BB78'];

function updateStrengthBar(pw) {
  const score = checkStrength(pw);
  for (let i = 1; i <= 4; i++) {
    const seg = document.getElementById(`seg${i}`);
    if (seg) seg.style.background = i <= score ? STRENGTH_COLORS[score] : 'var(--border)';
  }
  const label = document.getElementById('strengthLabel');
  if (label) {
    label.textContent = pw.length > 0 ? `Strength: ${STRENGTH_LABELS[score]}` : '';
    label.style.color = STRENGTH_COLORS[score] || 'var(--text-faint)';
  }
}

// ═══════════════════════════════════════════
//  REGISTER PAGE
// ═══════════════════════════════════════════
if (document.getElementById('registerForm')) {

  // Redirect if already logged in
  if (isLoggedIn()) window.location.href = 'index.html';

  initPasswordToggle('pwToggle1', 'password');
  initPasswordToggle('pwToggle2', 'confirmPassword');

  // Live strength meter
  document.getElementById('password').addEventListener('input', e => {
    updateStrengthBar(e.target.value);
  });

  document.getElementById('registerForm').addEventListener('submit', e => {
    e.preventDefault();
    hideAlert('formAlert');

    const firstName  = document.getElementById('firstName').value.trim();
    const lastName   = document.getElementById('lastName').value.trim();
    const email      = document.getElementById('email').value.trim().toLowerCase();
    const username   = document.getElementById('username').value.trim();
    const password   = document.getElementById('password').value;
    const confirm    = document.getElementById('confirmPassword').value;
    const termsOk    = document.getElementById('terms').checked;

    // Clear previous errors
    clearErrors(
      ['firstName','firstNameErr'], ['lastName','lastNameErr'],
      ['email','emailErr'], ['username','usernameErr'],
      ['password','passwordErr'], ['confirmPassword','confirmErr']
    );
    document.getElementById('termsErr').classList.remove('visible');

    let valid = true;

    if (!firstName) { setError('firstName','firstNameErr', true); valid = false; }
    if (!lastName)  { setError('lastName','lastNameErr',  true); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('email','emailErr', true); valid = false;
    }
    if (!username || !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setError('username','usernameErr', true); valid = false;
    }
    if (!password || password.length < 8) {
      setError('password','passwordErr', true); valid = false;
    }
    if (password !== confirm) {
      setError('confirmPassword','confirmErr', true); valid = false;
    }
    if (!termsOk) {
      document.getElementById('termsErr').classList.add('visible'); valid = false;
    }

    if (!valid) return;

    const users = getUsers();

    // Duplicate checks
    if (users.find(u => u.email === email)) {
      showAlert('formAlert', 'An account with that email already exists.', 'error'); return;
    }
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      showAlert('formAlert', 'That username is already taken. Try another.', 'error'); return;
    }

    // Save user
    const newUser = {
      id: Date.now(),
      firstName, lastName, email, username,
      password, // NOTE: plain-text for demo only — use hashing in production
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    saveUsers(users);
    setSession(newUser);

    // Success
    const btn = document.getElementById('submitBtn');
    btn.textContent = 'Account created ✓';
    btn.style.background = '#48BB78';
    showAlert('formAlert', `Welcome to HabitFlow, ${firstName}! Redirecting you to your tracker…`, 'success');

    setTimeout(() => { window.location.href = 'index.html'; }, 1800);
  });
}

// ═══════════════════════════════════════════
//  LOGIN PAGE
// ═══════════════════════════════════════════
if (document.getElementById('loginForm')) {

  // Redirect if already logged in
  if (isLoggedIn()) window.location.href = 'index.html';

  initPasswordToggle('pwToggle', 'password');

  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    hideAlert('formAlert');

    const identifier = document.getElementById('identifier').value.trim().toLowerCase();
    const password   = document.getElementById('password').value;
    const remember   = document.getElementById('remember').checked;

    clearErrors(['identifier','identifierErr'], ['password','passwordErr']);

    let valid = true;
    if (!identifier) { setError('identifier','identifierErr', true); valid = false; }
    if (!password)   { setError('password','passwordErr',   true); valid = false; }
    if (!valid) return;

    const users = getUsers();
    const user  = users.find(u =>
      (u.email === identifier || u.username.toLowerCase() === identifier) &&
      u.password === password
    );

    if (!user) {
      showAlert('formAlert', 'Incorrect email/username or password. Please try again.', 'error');
      document.getElementById('identifier').classList.add('error');
      document.getElementById('password').classList.add('error');
      return;
    }

    setSession(user);
    if (remember) {
      localStorage.setItem('habitflow_remember', user.username);
    }

    const btn = document.getElementById('submitBtn');
    btn.textContent = 'Logging in… ✓';
    btn.style.background = '#48BB78';
    showAlert('formAlert', `Welcome back, ${user.firstName}! Loading your habits…`, 'success');

    setTimeout(() => { window.location.href = 'index.html'; }, 1500);
  });

  // Pre-fill remembered username
  const remembered = localStorage.getItem('habitflow_remember');
  if (remembered) {
    document.getElementById('identifier').value = remembered;
    document.getElementById('remember').checked = true;
  }

  // ── Forgot Password Modal ────────────────
  const overlay   = document.getElementById('modalOverlay');
  const forgotLink = document.getElementById('forgotLink');
  const modalClose = document.getElementById('modalClose');
  const resetBtn   = document.getElementById('resetBtn');
  const resetEmail = document.getElementById('resetEmail');
  const resetEmailErr = document.getElementById('resetEmailErr');

  forgotLink.addEventListener('click', e => {
    e.preventDefault();
    overlay.classList.add('open');
    resetEmail.focus();
  });
  modalClose.addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });

  resetBtn.addEventListener('click', () => {
    hideAlert('resetAlert');
    resetEmailErr.classList.remove('visible');
    resetEmail.classList.remove('error');

    const em = resetEmail.value.trim().toLowerCase();
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      resetEmail.classList.add('error');
      resetEmailErr.classList.add('visible');
      return;
    }

    // Simulate sending email (no backend in this demo)
    showAlert('resetAlert', `If ${em} is registered, a reset link has been sent. Check your inbox.`, 'success');
    resetBtn.textContent = 'Email sent ✓';
    resetBtn.style.background = '#48BB78';
    resetBtn.disabled = true;
    setTimeout(() => overlay.classList.remove('open'), 3000);
  });
}
