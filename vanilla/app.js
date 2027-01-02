(function () {
  const S = window.LIBLIB_SEED;
  const clone = (v) => JSON.parse(JSON.stringify(v));

  const STORAGE_KEY = 'liblib_vanilla_state_v1';
  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentUserId: state.currentUserId,
          users: state.users,
          books: state.books,
          loans: state.loans,
          reservations: state.reservations,
          fines: state.fines,
          donations: state.donations,
          notifications: state.notifications,
          auditLog: state.auditLog,
          transactions: state.transactions,
          readingDays: state.readingDays,
        })
      );
    } catch {}
  }
  const saved = loadSaved();

  const state = {
    currentUserId: saved?.currentUserId ?? null,
    users: saved?.users ?? clone(S.users),
    books: saved?.books ?? clone(S.books),
    loans: saved?.loans ?? clone(S.loans),
    reservations: saved?.reservations ?? clone(S.reservations),
    fines: saved?.fines ?? clone(S.fines),
    donations: saved?.donations ?? clone(S.donations),
    notifications: saved?.notifications ?? clone(S.notifications),
    auditLog: saved?.auditLog ?? clone(S.auditLog),
    transactions: saved?.transactions ?? clone(S.transactions),
    importJobs: clone(S.importJobs),
    snowOn: false,
    lightsMode: 'static',
    mutedBulbs: {},
    musicPlaying: true,
    musicTrackId: S.TRACKS[Math.floor(Math.random() * S.TRACKS.length)].id,
    musicVolume: 45,
    dasherTreats: 0,
    dasherNose: true,
    dasherQuip: 0,
    readingDays: 5,
    pledgeCount: 18,
    giftIdx: null,
    heroSlide: 0,
    flash: null,
    lastResult: null,
  };

  // ---------- HELPERS ----------
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const currentUser = () => state.users.find((u) => u.id === state.currentUserId) || null;
  const homeForRole = (r) => ({ Member: '#/member', Donor: '#/donor', Librarian: '#/librarian', Admin: '#/admin' }[r] || '#/login');

  function addDays(iso, days) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
  }
  function diffDays(aIso, bIso) {
    const [y1, m1, d1] = aIso.split('-').map(Number);
    const [y2, m2, d2] = bIso.split('-').map(Number);
    return Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86400000);
  }
  function fmtDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
  function nowTime() {
    return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  function badgeClass(label) {
    if (['Active', 'On time', 'Available', 'Approved', 'Paid', 'OK', 'Return'].includes(label)) return 'badge badge-ok';
    if (['Due soon', 'Pending', 'Waiting', 'Disputed', 'Duplicate'].includes(label)) return 'badge badge-warn';
    if (['Overdue', 'Unpaid', 'Suspended', 'Rejected', 'Missing ISBN'].includes(label)) return 'badge badge-err';
    return 'badge';
  }
  function downloadCsv(filename, headers, rows) {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(q).join(','), ...rows.map((r) => r.map(q).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = filename;
    a.click();
  }
  function addAudit(action, record, changes) {
    const u = currentUser();
    state.auditLog.unshift({
      id: `A-${100 + state.auditLog.length + 1}`,
      time: nowTime(),
      user: u ? u.handle : 'system',
      action,
      record,
      changes,
    });
  }
  function coverHtml(title, compact) {
    const src = S.BOOK_COVERS[title];
    if (src) {
      return `<img src="${src}" alt="${esc(title)}" class="${compact ? 'book-cover-sm' : 'book-cover-img'}" />`;
    }
    return `<div class="${compact ? 'book-cover-sm' : 'book-cover-img'}" style="display:flex;align-items:center;justify-content:center;background:#ecfdf5;color:#047857;font-weight:700;font-size:${compact ? '14px' : '13px'};padding:8px;text-align:center;">${compact ? '📖' : esc(title)}</div>`;
  }
  function go(hash) {
    window.location.hash = hash;
  }

  // ---------- BACKEND API SYNC ----------
  fetch('/api/users')
    .then((r) => (r.ok ? r.json() : null))
    .then((rows) => {
      if (!Array.isArray(rows) || rows.length === 0) return;
      state.users = rows.map((r) => ({
        id: `U-${r.user_id}`,
        name: r.full_name,
        email: r.email,
        phone: r.phone || '',
        role: r.role,
        status: r.status,
        memberCode: r.user_code || undefined,
        memberCategory: r.member_category || undefined,
        organization: r.organization || undefined,
        handle: r.handle,
      }));
      render();
    })
    .catch(() => {});

  // ---------- HOLIDAY EFFECTS ----------
  function initSnow() {
    const layer = document.getElementById('snow-layer');
    layer.innerHTML = '';
    if (!state.snowOn) return;
    const chars = ['❄', '❅', '❆'];
    const sizes = ['22px', '18px', '15px'];
    for (let i = 0; i < 24; i++) {
      const span = document.createElement('span');
      span.className = 'snowflake';
      span.textContent = chars[i % 3];
      span.style.left = `${(i * 4.2) % 98}%`;
      span.style.fontSize = sizes[i % 3];
      span.style.animationDuration = `${8 + (i % 5) * 2}s`;
      span.style.animationDelay = `${(i % 7) * -1.4}s`;
      layer.appendChild(span);
    }
  }

  function renderLights() {
    const bar = document.getElementById('lights-bar');
    const colors = ['#FF3B30', '#22C55E', '#FACC15', '#38BDF8'];
    bar.innerHTML = Array.from({ length: 16 }, (_, idx) => {
      const c = colors[idx % 4];
      const on = state.lightsMode !== 'off' && !state.mutedBulbs[idx];
      const tw = state.lightsMode === 'twinkle' && on ? 'bulb-twinkle' : '';
      return `<button type="button" class="bulb-btn" data-bulb="${idx}" title="Click bulb to toggle">
        <span class="bulb-cap"></span>
        <span class="bulb-glass ${tw}" style="background:${on ? c : '#334155'};box-shadow:${on ? `0 0 10px ${c},0 0 18px ${c}` : 'none'};animation-delay:${(idx % 4) * 0.35}s;"></span>
      </button>`;
    }).join('');
    bar.querySelectorAll('[data-bulb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.bulb);
        state.mutedBulbs[i] = !state.mutedBulbs[i];
        renderLights();
      });
    });
  }

  function initSparkleTrail() {
    const layer = document.getElementById('sparkle-layer');
    let last = 0;
    const chars = ['❄', '✦', '✨', '⋆'];
    const colors = ['#FDE68A', '#FFFFFF', '#FCA5A5', '#86EFAC'];
    let idx = 0;
    window.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - last < 60) return;
      last = now;
      idx++;
      const el = document.createElement('span');
      el.className = 'sparkle';
      el.textContent = chars[idx % chars.length];
      el.style.left = `${e.clientX + 6}px`;
      el.style.top = `${e.clientY + 6}px`;
      el.style.color = colors[idx % colors.length];
      layer.appendChild(el);
      setTimeout(() => el.remove(), 650);
    }, { passive: true });
  }

  function syncMusicFrame(reloadSrc) {
    const frame = document.getElementById('yt-music-frame');
    if (!frame) return;
    const track = S.TRACKS.find((t) => t.id === state.musicTrackId) || S.TRACKS[0];
    const targetVol = state.musicPlaying ? state.musicVolume : 0;
    const sendCmd = (func, args = []) => {
      frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
    };
    if (reloadSrc) {
      const originParam = location.origin && location.origin !== 'null' ? `&origin=${encodeURIComponent(location.origin)}` : '';
      frame.src = `https://www.youtube.com/embed/${track.videoId}?enablejsapi=1&autoplay=1&start=${track.start}${originParam}`;
      frame.onload = () => {
        frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*');
        sendCmd('playVideo');
        sendCmd(state.musicPlaying ? 'unMute' : 'mute');
        sendCmd('setVolume', [targetVol]);
      };
    } else {
      sendCmd('playVideo');
      sendCmd(state.musicPlaying ? 'unMute' : 'mute');
      sendCmd('setVolume', [targetVol]);
    }
  }

  window.addEventListener('message', (e) => {
    if (typeof e.data !== 'string') return;
    try {
      const msg = JSON.parse(e.data);
      if (msg.event === 'onStateChange' && msg.info === 0) {
        const others = S.TRACKS.filter((t) => t.id !== state.musicTrackId);
        state.musicTrackId = others[Math.floor(Math.random() * others.length)].id;
        document.getElementById('music-select').value = state.musicTrackId;
        syncMusicFrame(true);
      }
    } catch {}
  });

  // ---------- CONFIRM DIALOG ----------
  let confirmCallback = null;
  function openConfirm(title, desc, onOk) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-desc').textContent = desc;
    document.getElementById('confirm-modal').classList.remove('hidden');
    confirmCallback = onOk;
  }
  document.getElementById('confirm-cancel').addEventListener('click', () => {
    document.getElementById('confirm-modal').classList.add('hidden');
  });
  document.getElementById('confirm-ok').addEventListener('click', () => {
    document.getElementById('confirm-modal').classList.add('hidden');
    if (confirmCallback) confirmCallback();
  });

  // ---------- HEADER & SIDEBAR ----------
  function renderChrome(user, path) {
    const rolePill = document.getElementById('role-pill');
    const alertsBtn = document.getElementById('alerts-btn');
    const alertsCount = document.getElementById('alerts-count');
    const logoutBtn = document.getElementById('logout-btn');
    const sidebar = document.getElementById('app-sidebar');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const topNav = document.getElementById('top-nav-links');
    const pageRoot = document.getElementById('page-root');

    if (!user) {
      rolePill.classList.add('hidden');
      alertsBtn.classList.add('hidden');
      logoutBtn.classList.add('hidden');
      sidebar.classList.add('hidden');
      if (mobileMenuBtn) mobileMenuBtn.classList.add('hidden');
      if (topNav) topNav.innerHTML = '';
      pageRoot.classList.add('auth-mode');
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    rolePill.textContent = user.role === 'Member' ? 'Student' : user.role;
    rolePill.classList.remove('hidden');
    const unread = state.notifications.filter((n) => !n.read).length;
    if (alertsCount) alertsCount.textContent = `Alerts (${unread})`;
    alertsBtn.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    pageRoot.classList.remove('auth-mode');

    const NAV = {
      Member: [
        ['#/member', 'Home'],
        ['#/member/catalog', 'Catalog'],
        ['#/member/loans', 'Your loans'],
        ['#/member/fines', 'Fines'],
        ['#/profile', 'Profile'],
      ],
      Donor: [
        ['#/donor', 'Home'],
        ['#/donor/donate', 'Submit donation'],
        ['#/donor/donations', 'My donations'],
        ['#/profile', 'Profile'],
      ],
      Librarian: [
        ['#/librarian', 'Dashboard'],
        ['#/librarian/catalog', 'Catalog'],
        ['#/librarian/members', 'Members'],
        ['#/librarian/circulation', 'Borrow / Return'],
        ['#/librarian/overdue', 'Overdue & fines'],
        ['#/librarian/donations', 'Donation review'],
        ['#/librarian/import-export', 'Import / Export'],
        ['#/profile', 'Profile'],
      ],
      Admin: [
        ['#/admin', 'Dashboard'],
        ['#/admin/users', 'Users & roles'],
        ['#/librarian/catalog', 'Catalog'],
        ['#/librarian/members', 'Members'],
        ['#/librarian/circulation', 'Borrow / Return'],
        ['#/librarian/overdue', 'Overdue & fines'],
        ['#/librarian/donations', 'Donation review'],
        ['#/admin/reports', 'Reports'],
        ['#/admin/audit', 'Audit log'],
        ['#/librarian/import-export', 'Import / Export'],
        ['#/profile', 'Profile'],
      ],
    }[user.role];

    // Keep left sidebar for all logged-in roles; no duplicate top nav links
    sidebar.classList.remove('hidden');
    if (mobileMenuBtn) mobileMenuBtn.classList.remove('hidden');
    document.getElementById('sidebar-nav').innerHTML = NAV.map(([to, label]) => {
      const active = path === to || (to !== '#/member' && to !== '#/donor' && to !== '#/librarian' && to !== '#/admin' && path.startsWith(to));
      return `<a href="${to}" class="nav-link ${active ? 'active' : ''}">${label}</a>`;
    }).join('');
    if (topNav) topNav.innerHTML = '';

    const dasherEl = document.getElementById('dasher-widget');
    if (dasherEl) {
      dasherEl.innerHTML = `
        <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border-color);font-size:14px;color:var(--text-secondary);display:grid;gap:8px;">
          <div style="font-weight:600;color:var(--text-primary);">Library desk</div>
          <div>Mon–Sat · 8:00 AM – 6:00 PM</div>
          <div>7-day loans · Max 3 active</div>
          <div>Overdue fine: PHP 10/day</div>
        </div>
      `;
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function renderBookCarouselHtml(carouselId) {
    const featured = state.books.filter((b) => S.BOOK_COVERS[b.title]);
    const idx = state.heroSlide % featured.length;
    return `
      <div class="hero-carousel" id="${carouselId}">
        <div class="hero-track" style="transform:translateX(-${idx * 100}%);">
          ${featured.map((b) => `
            <div class="hero-slide">
              <img src="${S.BOOK_COVERS[b.title]}" alt="${esc(b.title)}" />
              <div>
                <span class="badge badge-err" style="margin-bottom:6px;">Featured Title · ${esc(b.category)}</span>
                <h2 style="margin:4px 0;font-size:20px;font-weight:800;text-transform:uppercase;color:#fff;">${esc(b.title)}</h2>
                <p style="margin:0 0 10px;font-size:13px;color:#d4d4d4;">by ${esc(b.author)} · Shelf ${esc(b.shelf)} · ${b.availableCopies}/${b.totalCopies} available</p>
                ${currentUser() ? `<a href="#/member/book/${b.id}" class="btn btn-primary btn-sm">Borrow / View</a>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
        <button type="button" class="hero-arrow prev" data-hero-prev>‹</button>
        <button type="button" class="hero-arrow next" data-hero-next>›</button>
        <div class="hero-dots">
          ${featured.map((_, i) => `<button type="button" class="hero-dot ${idx === i ? 'active' : ''}" data-dot="${i}"></button>`).join('')}
        </div>
      </div>`;
  }

  function wireCarousel(root) {
    const featuredLen = state.books.filter((b) => S.BOOK_COVERS[b.title]).length;
    const prev = root.querySelector('[data-hero-prev]');
    const next = root.querySelector('[data-hero-next]');
    if (prev) prev.onclick = () => { state.heroSlide = (state.heroSlide + featuredLen - 1) % featuredLen; render(); };
    if (next) next.onclick = () => { state.heroSlide = (state.heroSlide + 1) % featuredLen; render(); };
    root.querySelectorAll('[data-dot]').forEach((d) => {
      d.onclick = () => { state.heroSlide = Number(d.dataset.dot); render(); };
    });
  }

  // ---------- PAGE RENDERERS ----------
  function renderLogin(root) {
    const showcaseBooks = state.books.slice(0, 4);
    root.innerHTML = `
      <div style="max-width:960px;margin:24px auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:28px;align-items:start;">
        <div id="login-card" class="card">
          <h1 class="page-title">Sign in to Liblib</h1>
          <p class="page-subtitle" style="margin-bottom:24px;">Use your school or library account</p>
          <div id="login-err"></div>
          <div class="field" style="margin-bottom:16px;">
            <label for="login-email">Email</label>
            <input id="login-email" class="input" type="email" placeholder="e.g. juan@school.edu" />
          </div>
          <div class="field" style="margin-bottom:24px;">
            <label for="login-pass">Password</label>
            <input id="login-pass" class="input" type="password" placeholder="Enter your password" />
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:16px;">
            <button type="button" class="btn btn-primary" data-role-login="Student">Log in as student</button>
            <button type="button" class="btn" data-role-login="Librarian">Log in as librarian</button>
            <button type="button" class="btn" data-role-login="Donor">Log in as donor</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-top:1px solid var(--border-color);">
            <span style="font-size:15px;color:var(--text-secondary);">Administrator</span>
            <button type="button" class="btn" data-role-login="Admin">Log in as admin</button>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:15px;padding-top:16px;border-top:1px solid var(--border-color);">
            <a href="#/forgot-password" style="color:var(--accent-green);font-weight:600;text-decoration:none;">Forgot password?</a>
            <a href="#/register" style="color:var(--text-primary);font-weight:600;text-decoration:none;">Create an account</a>
          </div>
          <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-color);font-size:15px;color:var(--text-secondary);line-height:1.6;">
            <strong style="color:var(--text-primary);">Library desk &amp; hours</strong><br />
            Mon–Sat · 8:00 AM – 6:00 PM · 7-day loans (max 3 active) · PHP 10/day overdue fine.
          </div>
        </div>

        <div>
          <h2 style="font-size:24px;margin:0 0 14px;">Featured on the shelves</h2>
          <div class="book-row-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:0;">
            ${showcaseBooks.map((b) => `
              <div class="book-card-lg">
                <div class="book-cover-160" style="padding:${S.BOOK_COVERS[b.title] ? '0' : '14px'};overflow:hidden;">
                  ${S.BOOK_COVERS[b.title]
                    ? `<img src="${S.BOOK_COVERS[b.title]}" alt="${esc(b.title)}" style="width:100%;height:100%;object-fit:cover;display:block;" />`
                    : `<span style="font-size:15px;color:var(--text-secondary);">${esc(b.category)}</span>
                       <div>
                         <div class="book-cover-title">${esc(b.title)}</div>
                         <div class="book-cover-author">${esc(b.author)}</div>
                       </div>`
                  }
                </div>
                <div style="font-weight:600;font-size:15px;line-height:1.3;">${esc(b.title)}</div>
                <span style="font-size:15px;color:var(--text-secondary);">${b.availableCopies}/${b.totalCopies} available</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>`;

    const MAX_LOGIN_ATTEMPTS = 3;
    const LOCKOUT_DURATION_MS = 60000;
    const loginAttempts = new Map();

    function checkLockout(key) {
      const entry = loginAttempts.get(key);
      if (!entry) return null;
      const now = Date.now();
      if (entry.lockedUntil > now) {
        const seconds = Math.ceil((entry.lockedUntil - now) / 1000);
        return `Too many failed login attempts. Please wait ${seconds}s before trying again.`;
      }
      if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
        loginAttempts.delete(key);
      }
      return null;
    }

    function recordFailedAttempt(key) {
      const now = Date.now();
      const prev = loginAttempts.get(key);
      const count = (prev && prev.lockedUntil <= now ? prev.count : 0) + 1;
      if (count >= MAX_LOGIN_ATTEMPTS) {
        loginAttempts.set(key, { count, lockedUntil: now + LOCKOUT_DURATION_MS });
        return `Too many failed login attempts. Account locked for ${LOCKOUT_DURATION_MS / 1000}s.`;
      }
      loginAttempts.set(key, { count, lockedUntil: 0 });
      const remaining = MAX_LOGIN_ATTEMPTS - count;
      return `Invalid password. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before temporary lockout.`;
    }

    function showLoginError(msg) {
      const errBox = document.getElementById('login-err');
      const card = document.getElementById('login-card');
      if (errBox) errBox.innerHTML = `<div class="banner banner-err">${msg}</div>`;
      if (card) {
        card.classList.remove('shake-error');
        void card.offsetWidth;
        card.classList.add('shake-error');
      }
    }

    root.querySelectorAll('[data-role-login]').forEach((btn) => {
      btn.onclick = () => {
        const email = document.getElementById('login-email').value.trim().toLowerCase();
        const pass = document.getElementById('login-pass').value;
        const cat = btn.dataset.roleLogin;
        if (!email || !pass) {
          showLoginError('Please enter both email and password.');
          return;
        }
        const attemptKey = `${cat}:${email}`;
        const lockoutMsg = checkLockout(attemptKey);
        if (lockoutMsg) {
          showLoginError(lockoutMsg);
          return;
        }
        if (cat === 'Admin') {
          if (email !== 'admin' || pass !== 'admin321') {
            const msg = recordFailedAttempt(attemptKey);
            showLoginError(`Invalid Admin credentials. ${msg}`);
            return;
          }
          loginAttempts.delete(attemptKey);
          const adm = state.users.find((u) => u.role === 'Admin');
          state.currentUserId = adm.id;
          go('#/admin');
          return;
        }
        const u = state.users.find((x) => x.email.toLowerCase() === email);
        if (!u) {
          showLoginError(`Account "${esc(email)}" is not registered. Please register first.`);
          return;
        }
        if (u.status === 'Suspended') {
          showLoginError('This account is currently Suspended.');
          return;
        }
        const ok = (cat === 'Donor' && u.role === 'Donor') || (cat === 'Librarian' && u.role === 'Librarian') || (cat === 'Student' && u.role === 'Member');
        if (!ok) {
          showLoginError(`This email is not registered as a ${cat}.`);
          return;
        }
        const expectedPass = u.password || 'password123';
        if (pass !== expectedPass) {
          const msg = recordFailedAttempt(attemptKey);
          showLoginError(msg);
          return;
        }
        loginAttempts.delete(attemptKey);
        state.currentUserId = u.id;
        go(homeForRole(u.role));
      };
    });
  }

  function renderRegister(root) {
    root.innerHTML = `
      <div class="card" style="max-width:460px;margin:24px auto;">
        <h1 class="page-title">Create account</h1>
        <p class="page-subtitle" style="margin-bottom:16px;">Register as Student, Librarian, or Donor</p>
        <div id="reg-err"></div>
        <form id="reg-form">
          <div class="field"><label>Full name</label><input id="reg-name" class="input" required /></div>
          <div class="field"><label>Email</label><input id="reg-email" class="input" type="email" required /></div>
          <div class="field"><label>Password</label><input id="reg-pass" class="input" type="password" required /></div>
          <div class="field"><label>I am a</label>
            <select id="reg-type" class="select">
              <option value="Student">Student</option>
              <option value="Librarian">Librarian</option>
              <option value="Donor">Donor</option>
            </select>
          </div>
          <div class="field"><label>ID number / organization</label><input id="reg-id" class="input" /></div>
          <div style="display:flex;gap:8px;">
            <button type="submit" class="btn btn-primary">Create account</button>
            <a href="#/login" class="btn">Cancel</a>
          </div>
        </form>
      </div>`;
    document.getElementById('reg-form').onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-pass').value;
      const accountType = document.getElementById('reg-type').value;
      const identifier = document.getElementById('reg-id').value.trim();
      if (accountType === 'Student' && !email.toLowerCase().endsWith('@school.edu')) {
        document.getElementById('reg-err').innerHTML = `<div class="banner banner-err">Student accounts must use a @school.edu email address.</div>`;
        return;
      }
      if (state.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        document.getElementById('reg-err').innerHTML = `<div class="banner banner-err">Email already registered.</div>`;
        return;
      }
      const role = accountType === 'Donor' ? 'Donor' : accountType === 'Librarian' ? 'Librarian' : 'Member';
      state.users.push({
        id: `U-${Date.now()}`,
        name,
        email,
        password,
        phone: '',
        role,
        status: 'Active',
        memberCode: role !== 'Donor' ? identifier || `2026-${Math.floor(100 + Math.random() * 900)}` : undefined,
        memberCategory: role === 'Member' ? 'Student' : undefined,
        organization: role === 'Donor' ? identifier || 'Independent Donor' : undefined,
        handle: email.split('@')[0],
      });
      try {
        await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, accountType, identifier }),
        });
      } catch {}
      state.flash = { tone: 'ok', text: `Account created for ${email}! Please log in as ${accountType}.` };
      saveState();
      go('#/login');
    };
  }

  function renderForgot(root) {
    root.innerHTML = `
      <div class="card" style="max-width:440px;margin:24px auto;">
        <h1 class="page-title">Reset password</h1>
        <p class="page-subtitle" style="margin-bottom:14px;">Enter your email to receive a reset link</p>
        <div id="fp-msg"></div>
        <div class="field"><label>Email</label><input id="fp-email" class="input" type="email" /></div>
        <div style="display:flex;gap:8px;">
          <button id="fp-send" type="button" class="btn btn-primary">Send reset link</button>
          <a href="#/login" class="btn">Cancel</a>
        </div>
      </div>`;
    document.getElementById('fp-send').onclick = () => {
      const em = document.getElementById('fp-email').value.trim();
      document.getElementById('fp-msg').innerHTML = em.includes('@')
        ? `<div class="banner banner-ok">Reset instructions sent to ${esc(em)}.</div>`
        : `<div class="banner banner-err">Enter a valid email address.</div>`;
    };
  }

  function renderMemberHome(root, user) {
    const activeLoans = state.loans.filter((l) => l.memberId === user.id && l.status !== 'Returned');
    const featuredBooks = state.books.slice(0, 6);
    const moreBooks = state.books.slice(6, 12);

    root.innerHTML = `
      <div class="hero-search-box">
        <h1 class="page-title">Welcome, ${esc(user.name.split(' ')[0])}</h1>
        <p class="page-subtitle">Search the library catalog by title, author, or subject.</p>
        <form id="home-search-form" class="search-row">
          <input id="home-search-input" class="input" type="search" placeholder="Search books, authors, or ISBN..." aria-label="Search library catalog" />
          <button type="submit" class="btn btn-primary">
            <i data-lucide="search"></i>
            <span>Search catalog</span>
          </button>
        </form>
      </div>

      <section style="margin-bottom:36px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px;">
          <h2 style="font-size:24px;margin:0;">Your loans</h2>
          <a href="#/member/loans" style="color:var(--accent-green);font-weight:600;text-decoration:none;font-size:15px;">View all loans</a>
        </div>
        ${activeLoans.length === 0
          ? `<div class="card" style="padding:20px;color:var(--text-secondary);">You have no active loans right now.</div>`
          : `<div class="loans-list">
              ${activeLoans.map((l) => {
                const isOverdue = l.status === 'Overdue' || diffDays(l.dueDate, S.TODAY) < 0;
                return `
                  <div class="loan-item">
                    <div>
                      <div style="font-weight:700;">${esc(l.bookTitle)}</div>
                      <div style="font-size:15px;color:var(--text-secondary);">Borrowed ${esc(l.borrowedDate || '')}</div>
                    </div>
                    <div class="${isOverdue ? 'loan-due-overdue' : ''}" style="font-size:15px;">
                      Due ${esc(l.dueDate)}${isOverdue ? ' (Overdue)' : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>`
        }
      </section>

      <section>
        <h2 style="font-size:24px;margin:0;">Featured books</h2>
        <div class="book-row-grid">
          ${featuredBooks.map((b) => `
            <a href="#/member/book/${b.id}" class="book-card-lg">
              <div class="book-cover-160" style="padding:${S.BOOK_COVERS[b.title] ? '0' : '14px'};overflow:hidden;">
                ${S.BOOK_COVERS[b.title]
                  ? `<img src="${S.BOOK_COVERS[b.title]}" alt="${esc(b.title)}" style="width:100%;height:100%;object-fit:cover;display:block;" />`
                  : `<span style="font-size:15px;color:var(--text-secondary);">${esc(b.category)}</span>
                     <div>
                       <div class="book-cover-title">${esc(b.title)}</div>
                       <div class="book-cover-author">${esc(b.author)}</div>
                     </div>`
                }
              </div>
              <div style="font-weight:600;font-size:15px;line-height:1.3;">${esc(b.title)}</div>
              <span style="font-size:15px;color:var(--accent-green);font-weight:600;">${b.availableCopies > 0 ? 'Available' : 'Checked out'}</span>
            </a>
          `).join('')}
        </div>
      </section>

      ${moreBooks.length > 0 ? `
        <section>
          <h2 style="font-size:24px;margin:0;">More from the shelves</h2>
          <div class="book-row-grid">
            ${moreBooks.map((b) => `
              <a href="#/member/book/${b.id}" class="book-card-lg">
                <div class="book-cover-160" style="padding:${S.BOOK_COVERS[b.title] ? '0' : '14px'};overflow:hidden;">
                  ${S.BOOK_COVERS[b.title]
                    ? `<img src="${S.BOOK_COVERS[b.title]}" alt="${esc(b.title)}" style="width:100%;height:100%;object-fit:cover;display:block;" />`
                    : `<span style="font-size:15px;color:var(--text-secondary);">${esc(b.category)}</span>
                       <div>
                         <div class="book-cover-title">${esc(b.title)}</div>
                         <div class="book-cover-author">${esc(b.author)}</div>
                       </div>`
                  }
                </div>
                <div style="font-weight:600;font-size:15px;line-height:1.3;">${esc(b.title)}</div>
                <span style="font-size:15px;color:var(--accent-green);font-weight:600;">${b.availableCopies > 0 ? 'Available' : 'Checked out'}</span>
              </a>
            `).join('')}
          </div>
        </section>
      ` : ''}

      <section class="grid-3" style="margin-top:12px;">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
            <h3 style="margin:0;font-size:20px;">Winter reading challenge</h3>
            <span style="font-size:15px;color:var(--accent-green);font-weight:600;">${state.readingDays} / 10 days</span>
          </div>
          <p style="font-size:15px;color:var(--text-secondary);margin:0 0 14px;">Read 10 days this December to earn a festive library bookmark at the desk.</p>
          <div style="height:10px;background:var(--bg-muted);border-radius:999px;overflow:hidden;margin-bottom:16px;">
            <div style="height:100%;width:${Math.min(100, state.readingDays * 10)}%;background:var(--accent-green);transition:width 0.2s;"></div>
          </div>
          <button id="log-read-btn" type="button" class="btn btn-primary" ${state.readingDays >= 10 ? 'disabled' : ''}>
            ${state.readingDays >= 10 ? 'Goal reached' : 'Log reading day'}
          </button>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px;">
            <h3 style="margin:0;font-size:20px;">My reservations</h3>
            <a href="#/member/reservations" style="font-size:15px;color:var(--accent-green);font-weight:600;text-decoration:none;">Open</a>
          </div>
          <div style="display:grid;gap:10px;">
            ${(state.reservations.filter((r) => r.memberId === user.id).slice(0, 3)).map((r) => {
              const b = state.books.find((x) => x.id === r.bookId);
              return `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:8px;background:var(--bg-muted);border:1px solid var(--border-color);">
                  <span style="font-size:15px;font-weight:600;">${esc(b ? b.title : r.bookId)}</span>
                  <span class="badge">${esc(r.status)}</span>
                </div>
              `;
            }).join('') || `<div style="font-size:15px;color:var(--text-secondary);">No active reservations.</div>`}
          </div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <h3 style="margin:0 0 8px;font-size:20px;">Holiday library hours</h3>
            <p style="font-size:15px;color:var(--text-secondary);margin:0;line-height:1.6;">
              Dec 14–23: 8:00 AM – 6:00 PM. Returns slot stays open 24/7 at the main lobby.
            </p>
          </div>
          <a href="#/member/catalog" class="btn" style="margin-top:16px;">Browse catalog</a>
        </div>
      </section>
    `;

    const logReadBtn = document.getElementById('log-read-btn');
    if (logReadBtn) {
      logReadBtn.onclick = () => {
        state.readingDays = Math.min(10, state.readingDays + 1);
        render();
      };
    }

    const form = document.getElementById('home-search-form');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const q = document.getElementById('home-search-input').value.trim();
        state.catalogQuery = q;
        go('#/member/catalog');
      };
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function renderCatalog(root, isLibrarian) {
    const q = (state.catQuery || '').toLowerCase();
    const list = state.books.filter((b) => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.toLowerCase().includes(q));
    root.innerHTML = `
      <div class="page-header">
        <div><h1 class="page-title">${isLibrarian ? 'Catalog management' : 'Search catalog'}</h1><p class="page-subtitle">${list.length} title(s)</p></div>
        ${isLibrarian ? `<div style="display:flex;gap:8px;"><a href="#/librarian/books/new" class="btn btn-primary">Add book</a><a href="#/librarian/import-export" class="btn">Import / Export</a></div>` : ''}
      </div>
      <div style="display:flex;gap:8px;margin-bottom:16px;">
        <input id="cat-q" class="input" value="${esc(state.catQuery || '')}" placeholder="Search title, author, ISBN…" />
        <button id="cat-go" class="btn btn-primary">Search</button>
        <button id="cat-clr" class="btn">Clear</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Available</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map((b) => `<tr>
              <td><strong>${esc(b.title)}</strong> ${b.isNewDonation ? `<span class="badge badge-ok">(new, from ${esc(b.donationRef)})</span>` : ''}</td>
              <td>${esc(b.author)}</td><td>${esc(b.category)}</td>
              <td>${b.availableCopies} / ${b.totalCopies}</td>
              <td><a href="${isLibrarian ? `#/librarian/books/${b.id}/edit` : `#/member/book/${b.id}`}" class="btn btn-sm">${isLibrarian ? 'Edit' : 'View'}</a></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    document.getElementById('cat-go').onclick = () => { state.catQuery = document.getElementById('cat-q').value; render(); };
    document.getElementById('cat-clr').onclick = () => { state.catQuery = ''; render(); };
  }

  function renderBookDetail(root, user, bookId) {
    const b = state.books.find((x) => x.id === bookId);
    if (!b) { root.innerHTML = `<p>Book not found.</p><a href="#/member/catalog" class="btn">Back</a>`; return; }
    root.innerHTML = `
      <div class="page-header"><div><h1 class="page-title">${esc(b.title)}</h1><p class="page-subtitle">by ${esc(b.author)} · ISBN ${esc(b.isbn)}</p></div></div>
      <div class="card" style="display:flex;flex-wrap:wrap;gap:24px;">
        ${coverHtml(b.title, false)}
        <div style="flex:1;min-width:240px;">
          <p><strong>Category:</strong> ${esc(b.category)} · <strong>Shelf:</strong> ${esc(b.shelf)}</p>
          <p><strong>Copies available:</strong> ${b.availableCopies} of ${b.totalCopies}</p>
          <div class="banner">Loan period 7 days · max 3 books · PHP 10 fine per overdue day</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="borrow-now" class="btn btn-primary">Borrow this book</button>
            <button id="reserve-now" class="btn">Reserve</button>
            <a href="#/member/catalog" class="btn">Back to results</a>
          </div>
        </div>
      </div>`;
    document.getElementById('borrow-now').onclick = () => {
      const res = borrowBook(user.memberCode || user.id, b.id);
      state.flash = res.ok ? { tone: 'ok', text: `Borrowed "${b.title}". Due ${fmtDate(res.dueDate)}.` } : { tone: 'err', text: res.error };
      render();
    };
    document.getElementById('reserve-now').onclick = () => {
      if (state.reservations.some((r) => r.memberId === user.id && r.bookId === b.id)) {
        state.flash = { tone: 'err', text: 'You already reserved this title.' };
      } else {
        state.reservations.push({ id: `R-${Date.now()}`, bookId: b.id, memberId: user.id, createdAt: S.TODAY, status: b.availableCopies > 0 ? 'Ready for pickup' : 'Waiting', queuePosition: 1 });
        state.flash = { tone: 'ok', text: `Reserved "${b.title}".` };
      }
      render();
    };
  }

  function borrowBook(memberQuery, bookQuery, simLock) {
    const qm = memberQuery.trim().toLowerCase();
    const qb = bookQuery.trim().toLowerCase();
    const member = state.users.find((u) => u.role === 'Member' && ((u.memberCode || '').toLowerCase() === qm || u.id.toLowerCase() === qm));
    if (!member) return { ok: false, error: `Member "${memberQuery}" not found.` };
    const book = state.books.find((b) => b.barcode.toLowerCase() === qb || b.isbn.toLowerCase() === qb || b.id.toLowerCase() === qb || b.title.toLowerCase().includes(qb));
    if (!book) return { ok: false, error: `Book "${bookQuery}" not found.` };
    if (member.status === 'Suspended') return { ok: false, error: `Member suspended: ${member.name} cannot borrow.` };
    const active = state.loans.filter((l) => l.memberId === member.id && l.status !== 'Returned');
    if (active.length >= S.MAX_LOANS) return { ok: false, error: `Limit reached: ${member.name} already has 3 active loans.` };
    const unpaid = state.fines.filter((f) => f.memberId === member.id && f.status === 'Unpaid').reduce((s, f) => s + f.amount, 0);
    if (unpaid > 0) return { ok: false, error: `Blocking fines: ${member.name} has PHP ${unpaid} unpaid fines.` };
    if (book.availableCopies <= 0) return { ok: false, error: `No copies available for "${book.title}".` };
    if (simLock) return { ok: false, error: `Last copy just taken: "${book.title}" is locked.` };

    const before = book.availableCopies;
    book.availableCopies -= 1;
    const dueDate = addDays(S.TODAY, S.LOAN_DAYS);
    state.loans.unshift({ id: `L-${Date.now()}`, bookId: book.id, memberId: member.id, borrowedDate: S.TODAY, dueDate, status: 'Active', renewedCount: 0 });
    state.transactions.unshift({ id: `TX-${Date.now()}`, time: nowTime(), memberName: member.name, bookTitle: book.title, type: 'Borrow' });
    addAudit('Borrow', `Book #${book.id}`, [{ field: 'Available copies', before: `${before}/${book.totalCopies}`, after: `${book.availableCopies}/${book.totalCopies}` }]);
    return { ok: true, book, member, before, after: book.availableCopies, dueDate };
  }

  // ---------- ROUTER ----------
  function render() {
    saveState();
    const hash = window.location.hash || '#/';
    const path = hash.split('?')[0];
    const user = currentUser();
    const root = document.getElementById('page-root');

    if (path === '#/' || path === '') {
      go(user ? homeForRole(user.role) : '#/login');
      return;
    }

    renderChrome(user, path);

    const flashHtml = state.flash ? `<div class="banner banner-${state.flash.tone}">${esc(state.flash.text)}</div>` : '';
    state.flash = null;

    if (path === '#/login') return renderLogin(root);
    if (path === '#/register') return renderRegister(root);
    if (path === '#/forgot-password') return renderForgot(root);

    if (!user) { go('#/login'); return; }

    // Role Guards
    if (path.startsWith('#/member') && user.role !== 'Member') {
      addAudit('Access denied', path, [{ field: 'Role', before: user.role, after: 'Blocked' }]);
      root.innerHTML = `<div class="page-header"><h1 class="page-title">Access denied</h1></div><div class="banner banner-warn">Your role (${user.role}) does not have permission to open ${esc(path)}. Attempt written to audit log.</div><a href="${homeForRole(user.role)}" class="btn btn-primary">Go back</a>`;
      return;
    }
    if (path.startsWith('#/donor') && user.role !== 'Donor') {
      addAudit('Access denied', path, [{ field: 'Role', before: user.role, after: 'Blocked' }]);
      root.innerHTML = `<div class="page-header"><h1 class="page-title">Access denied</h1></div><div class="banner banner-warn">Your role (${user.role}) does not have permission to open ${esc(path)}. Attempt written to audit log.</div><a href="${homeForRole(user.role)}" class="btn btn-primary">Go back</a>`;
      return;
    }
    if (path.startsWith('#/librarian') && !['Librarian', 'Admin'].includes(user.role)) {
      addAudit('Access denied', path, [{ field: 'Role', before: user.role, after: 'Blocked' }]);
      root.innerHTML = `<div class="page-header"><h1 class="page-title">Access denied</h1></div><div class="banner banner-warn">Your role (${user.role}) does not have permission to open ${esc(path)}. Attempt written to audit log.</div><a href="${homeForRole(user.role)}" class="btn btn-primary">Go back</a>`;
      return;
    }
    if (path.startsWith('#/admin') && user.role !== 'Admin') {
      addAudit('Access denied', path, [{ field: 'Role', before: user.role, after: 'Blocked' }]);
      root.innerHTML = `<div class="page-header"><h1 class="page-title">Access denied</h1></div><div class="banner banner-warn">Your role (${user.role}) does not have permission to open ${esc(path)}. Attempt written to audit log.</div><a href="${homeForRole(user.role)}" class="btn btn-primary">Go back</a>`;
      return;
    }

    // Shared Routes
    if (path === '#/notifications') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Notifications</h1></div>
        <div class="table-wrap" style="margin-bottom:14px;"><table><thead><tr><th>Message</th><th>When</th><th>Action</th></tr></thead><tbody>
        ${state.notifications.map((n) => `<tr><td>${esc(n.message)}</td><td>${n.when}</td><td><a href="${n.targetRoute}" class="btn btn-sm">Open</a></td></tr>`).join('')}
        </tbody></table></div>
        <button id="mark-all-read" class="btn btn-primary">Mark all as read</button> <a href="${homeForRole(user.role)}" class="btn">Close</a>`;
      document.getElementById('mark-all-read').onclick = () => { state.notifications.forEach((n) => (n.read = true)); render(); };
      return;
    }
    if (path === '#/profile') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">My profile</h1></div>
        <div class="card" style="max-width:520px;">
          <div class="field"><label>Full name</label><input id="prof-name" class="input" value="${esc(user.name)}" /></div>
          <div class="field"><label>Email</label><input id="prof-email" class="input" value="${esc(user.email)}" /></div>
          <div class="field"><label>Phone</label><input id="prof-phone" class="input" value="${esc(user.phone || '')}" /></div>
          <button id="prof-save" class="btn btn-primary">Save changes</button> <a href="#/change-password" class="btn">Change password</a>
        </div>`;
      document.getElementById('prof-save').onclick = () => {
        user.name = document.getElementById('prof-name').value;
        user.email = document.getElementById('prof-email').value;
        user.phone = document.getElementById('prof-phone').value;
        state.flash = { tone: 'ok', text: 'Profile saved.' };
        render();
      };
      return;
    }
    if (path === '#/change-password') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Change password</h1></div>
        <div class="card" style="max-width:520px;">
          <div class="field"><label>Current password</label><input type="password" class="input" /></div>
          <div class="field"><label>New password</label><input type="password" class="input" /></div>
          <div class="field"><label>Confirm password</label><input type="password" class="input" /></div>
          <button id="pw-save" class="btn btn-primary">Update password</button> <a href="#/profile" class="btn">Cancel</a>
        </div>`;
      document.getElementById('pw-save').onclick = () => { state.flash = { tone: 'ok', text: 'Password updated.' }; go('#/profile'); };
      return;
    }

    // Member Routes
    if (path === '#/member') return renderMemberHome(root, user);
    if (path === '#/member/catalog') return renderCatalog(root, false);
    if (path.startsWith('#/member/book/')) return renderBookDetail(root, user, path.split('/').pop());
    if (path === '#/member/loans') {
      const loans = state.loans.filter((l) => l.memberId === user.id && l.status !== 'Returned');
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">My loans</h1></div>
        <div class="table-wrap" style="margin-bottom:14px;"><table><thead><tr><th>Title</th><th>Borrowed</th><th>Due</th><th>Status</th></tr></thead><tbody>
        ${loans.map((l) => `<tr><td><strong>${esc(state.books.find((b) => b.id === l.bookId)?.title)}</strong></td><td>${fmtDate(l.borrowedDate)}</td><td>${fmtDate(l.dueDate)}</td><td><span class="${badgeClass(l.status)}">${l.status}</span></td></tr>`).join('') || '<tr><td colspan="4">No active loans.</td></tr>'}
        </tbody></table></div>
        <a href="#/member/catalog" class="btn btn-primary">Find more books</a> <a href="#/member/reservations" class="btn">My reservations</a>`;
      return;
    }
    if (path === '#/member/reservations') {
      const resList = state.reservations.filter((r) => r.memberId === user.id);
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">My reservations</h1></div>
        <div class="table-wrap" style="margin-bottom:14px;"><table><thead><tr><th>Title</th><th>Queue</th><th>Status</th><th>Action</th></tr></thead><tbody>
        ${resList.map((r) => `<tr><td><strong>${esc(state.books.find((b) => b.id === r.bookId)?.title)}</strong></td><td>#${r.queuePosition}</td><td><span class="${badgeClass(r.status)}">${r.status}</span></td><td><button class="btn btn-sm" data-cancel-res="${r.id}">Cancel</button></td></tr>`).join('') || '<tr><td colspan="4">No reservations.</td></tr>'}
        </tbody></table></div>
        <div class="banner">Reserved copies are held for 2 days after they are returned.</div>`;
      root.querySelectorAll('[data-cancel-res]').forEach((b) => {
        b.onclick = () => { state.reservations = state.reservations.filter((r) => r.id !== b.dataset.cancelRes); render(); };
      });
      return;
    }
    if (path === '#/member/fines') {
      const fines = state.fines.filter((f) => f.memberId === user.id);
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">My fines</h1></div>
        <div class="table-wrap" style="margin-bottom:14px;"><table><thead><tr><th>Ref</th><th>Book</th><th>Days late</th><th>Amount</th><th>Status</th></tr></thead><tbody>
        ${fines.map((f) => `<tr><td>${f.ref}</td><td>${esc(state.books.find((b) => b.id === f.bookId)?.title)}</td><td>${f.daysLate}</td><td>PHP ${f.amount}</td><td><span class="${badgeClass(f.status)}">${f.status}</span></td></tr>`).join('') || '<tr><td colspan="5">No fines.</td></tr>'}
        </tbody></table></div>
        <div class="banner">Fines are settled at the library desk (Reference F-2041).</div>`;
      return;
    }

    // Donor Routes
    if (path === '#/donor') {
      const dons = state.donations.filter((d) => d.donorId === user.id);
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Welcome, ${esc(user.name.split(' ')[0])}</h1><a href="#/donor/donate" class="btn btn-primary">Donate books</a></div>
        <div class="grid-3" style="margin-bottom:18px;">
          <div class="stat-card"><div class="stat-label">Donations submitted</div><div class="stat-value">${dons.length}</div></div>
          <div class="stat-card"><div class="stat-label">Pending review</div><div class="stat-value">${dons.filter((d) => d.status === 'Pending').length}</div></div>
          <div class="stat-card"><div class="stat-label">December Drive Goal</div><div class="stat-value">${state.pledgeCount} / 25</div></div>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Ref</th><th>Date</th><th>Status</th><th>Action</th></tr></thead><tbody>
        ${dons.map((d) => `<tr><td><strong>${d.id}</strong></td><td>${fmtDate(d.submittedDate)}</td><td><span class="${badgeClass(d.status)}">${d.status}</span></td><td><a href="#/donor/donations/${d.id}" class="btn btn-sm">View</a></td></tr>`).join('')}
        </tbody></table></div>`;
      return;
    }
    if (path === '#/donor/donate') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Submit a donation</h1></div>
        <div class="card" style="max-width:600px;">
          <div class="field"><label>Book title</label><input id="don-title" class="input" required /></div>
          <div class="field"><label>Author</label><input id="don-author" class="input" required /></div>
          <div class="field"><label>Condition</label><select id="don-cond" class="select"><option>Good</option><option>New</option><option>Worn</option></select></div>
          <div class="field"><label>Quantity</label><input id="don-qty" class="input" type="number" value="1" min="1" /></div>
          <button id="don-submit" class="btn btn-primary">Submit donation</button> <a href="#/donor" class="btn">Cancel</a>
        </div>`;
      document.getElementById('don-submit').onclick = () => {
        const title = document.getElementById('don-title').value.trim();
        const author = document.getElementById('don-author').value.trim();
        if (!title || !author) return;
        const id = `D-0${20 + state.donations.length}`;
        state.donations.unshift({ id, donorId: user.id, donorName: user.name, submittedDate: S.TODAY, status: 'Pending', items: [{ title, author, condition: document.getElementById('don-cond').value, quantity: Number(document.getElementById('don-qty').value) || 1 }] });
        state.flash = { tone: 'ok', text: `Donation ${id} submitted!` };
        go('#/donor');
      };
      return;
    }
    if (path === '#/donor/donations' || path.startsWith('#/donor/donations/')) {
      const id = path.split('/').pop();
      const d = state.donations.find((x) => x.id === id) || state.donations.find((x) => x.donorId === user.id);
      if (!d) { go('#/donor'); return; }
      root.innerHTML = `<div class="page-header"><h1 class="page-title">Donation ${d.id}</h1><span class="${badgeClass(d.status)}">${d.status}</span></div>
        <div class="table-wrap" style="margin-bottom:14px;"><table><thead><tr><th>Title</th><th>Author</th><th>Condition</th><th>Qty</th></tr></thead><tbody>
        ${d.items.map((i) => `<tr><td>${esc(i.title)}</td><td>${esc(i.author)}</td><td>${i.condition}</td><td>${i.quantity}</td></tr>`).join('')}
        </tbody></table></div>
        <a href="#/donor" class="btn">Back</a>`;
      return;
    }

    // Librarian & Admin Routes
    if (path === '#/librarian') {
      const active = state.loans.filter((l) => l.status !== 'Returned').length;
      const overdue = state.loans.filter((l) => l.status === 'Overdue').length;
      const pendingDon = state.donations.filter((d) => d.status === 'Pending').length;
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Librarian dashboard</h1></div>
      <div class="stat-summary-row">
          <button class="stat-card" onclick="location.hash='#/librarian/circulation'"><div class="stat-label">Books on loan</div><div class="stat-value">${active}</div></button>
          <button class="stat-card" onclick="location.hash='#/librarian/overdue'"><div class="stat-label">Overdue</div><div class="stat-value" style="color:var(--danger-red);">${overdue}</div></button>
          <button class="stat-card" onclick="location.hash='#/librarian/donations'"><div class="stat-label">Donations to review</div><div class="stat-value">${pendingDon}</div></button>
          <button class="stat-card" onclick="location.hash='#/librarian/catalog'"><div class="stat-label">Titles in catalog</div><div class="stat-value">${state.books.length}</div></button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="#/librarian/circulation" class="btn btn-primary">Borrow / Return</a>
          <a href="#/librarian/books/new" class="btn">Add book</a>
          <a href="#/librarian/members/new" class="btn">Add member</a>
          <a href="#/librarian/import-export" class="btn">Import CSV</a>
        </div>`;
      return;
    }
    if (path === '#/librarian/catalog') return renderCatalog(root, true);
    if (path === '#/librarian/books/new' || path.endsWith('/edit') && path.includes('/books/')) {
      const bookId = path.includes('/edit') ? path.split('/')[3] : null;
      const b = bookId ? state.books.find((x) => x.id === bookId) : null;
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Book details</h1></div>
        <div class="card" style="max-width:600px;">
          <div class="grid-2">
            <div class="field"><label>Title</label><input id="bf-title" class="input" value="${esc(b?.title || '')}" /></div>
            <div class="field"><label>Author</label><input id="bf-author" class="input" value="${esc(b?.author || '')}" /></div>
            <div class="field"><label>ISBN</label><input id="bf-isbn" class="input" value="${esc(b?.isbn || '')}" /></div>
            <div class="field"><label>Category</label><input id="bf-cat" class="input" value="${esc(b?.category || 'Computing')}" /></div>
            <div class="field"><label>Total copies</label><input id="bf-copies" class="input" type="number" min="1" value="${b?.totalCopies || 1}" /></div>
            <div class="field"><label>Shelf</label><input id="bf-shelf" class="input" value="${esc(b?.shelf || '')}" /></div>
          </div>
          <div style="display:flex;gap:8px;">
            <button id="bf-save" class="btn btn-primary">Save book</button>
            ${b ? `<button id="bf-del" class="btn btn-danger">Delete</button>` : ''}
            <a href="#/librarian/catalog" class="btn">Cancel</a>
          </div>
        </div>`;
      document.getElementById('bf-save').onclick = () => {
        const title = document.getElementById('bf-title').value.trim();
        const author = document.getElementById('bf-author').value.trim();
        const isbn = document.getElementById('bf-isbn').value.trim();
        const category = document.getElementById('bf-cat').value.trim();
        const totalCopies = Math.max(1, Number(document.getElementById('bf-copies').value));
        const shelf = document.getElementById('bf-shelf').value.trim();
        if (b) {
          Object.assign(b, { title, author, isbn, category, totalCopies, shelf });
          addAudit('Update', `Book #${b.id}`, [{ field: 'Title', before: b.title, after: title }]);
        } else {
          const id = `B-${222 + state.books.length}`;
          state.books.unshift({ id, barcode: `LIB-${222 + state.books.length}`, title, author, isbn, category, shelf, totalCopies, availableCopies: totalCopies });
          addAudit('Create', `Book #${id}`, [{ field: 'Title', before: '—', after: title }]);
        }
        go('#/librarian/catalog');
      };
      if (b) {
        document.getElementById('bf-del').onclick = () => {
          openConfirm('Delete this book?', 'This cannot be undone. Books with active loans cannot be deleted.', () => {
            if (state.loans.some((l) => l.bookId === b.id && l.status !== 'Returned')) {
              state.flash = { tone: 'err', text: 'Cannot delete: active loans exist.' };
              render();
              return;
            }
            state.books = state.books.filter((x) => x.id !== b.id);
            go('#/librarian/catalog');
          });
        };
      }
      return;
    }
    if (path === '#/librarian/members' || path === '#/librarian/members/new') {
      const members = state.users.filter((u) => u.role === 'Member');
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Members</h1></div>
        <div class="table-wrap"><table><thead><tr><th>Name</th><th>ID</th><th>Status</th></tr></thead><tbody>
        ${members.map((m) => `<tr><td><strong>${esc(m.name)}</strong></td><td>${esc(m.memberCode || '—')}</td><td><span class="${badgeClass(m.status)}">${m.status}</span></td></tr>`).join('')}
        </tbody></table></div>`;
      return;
    }
    if (path === '#/librarian/circulation') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Borrow / Return</h1></div>
        <div class="card" style="margin-bottom:18px;">
          <div class="grid-2">
            <div class="field"><label>Member ID</label><input id="circ-mem" class="input" value="2020-0891" /></div>
            <div class="field"><label>Book barcode / ISBN</label><input id="circ-book" class="input" value="978-0133970777" /></div>
          </div>
          <div class="banner">System checks: member active, under 3 loans, no blocking fines, and a copy is available.</div>
          <button id="circ-borrow" class="btn btn-primary">Confirm borrow</button>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Time</th><th>Member</th><th>Book</th><th>Type</th></tr></thead><tbody>
        ${state.transactions.slice(0, 6).map((t) => `<tr><td>${t.time}</td><td>${esc(t.memberName)}</td><td>${esc(t.bookTitle)}</td><td><span class="${badgeClass(t.type)}">${t.type}</span></td></tr>`).join('')}
        </tbody></table></div>`;
      document.getElementById('circ-borrow').onclick = () => {
        const res = borrowBook(document.getElementById('circ-mem').value, document.getElementById('circ-book').value);
        state.flash = res.ok ? { tone: 'ok', text: `Loan recorded: ${res.book.title} to ${res.member.name} (Copies: ${res.before} → ${res.after})` } : { tone: 'err', text: res.error };
        render();
      };
      return;
    }
    if (path === '#/librarian/overdue') {
      const over = state.loans.filter((l) => l.status === 'Overdue');
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Overdue &amp; fines</h1></div>
        <div class="table-wrap" style="margin-bottom:14px;"><table><thead><tr><th>Member</th><th>Book</th><th>Days late</th><th>Fine</th></tr></thead><tbody>
        ${over.map((l) => {
          const days = Math.max(1, diffDays(S.TODAY, l.dueDate));
          return `<tr><td>${esc(state.users.find((u) => u.id === l.memberId)?.name)}</td><td>${esc(state.books.find((b) => b.id === l.bookId)?.title)}</td><td>${days}</td><td>PHP ${days * S.FINE_PER_DAY}</td></tr>`;
        }).join('') || '<tr><td colspan="4">No overdue loans.</td></tr>'}
        </tbody></table></div>`;
      return;
    }
    if (path === '#/librarian/donations') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Donation review</h1></div>
        <div class="table-wrap"><table><thead><tr><th>Ref</th><th>Donor</th><th>Date</th><th>Status</th><th>Action</th></tr></thead><tbody>
        ${state.donations.map((d) => `<tr><td><strong>${d.id}</strong></td><td>${esc(d.donorName)}</td><td>${fmtDate(d.submittedDate)}</td><td><span class="${badgeClass(d.status)}">${d.status}</span></td><td>${d.status === 'Pending' ? `<div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn btn-primary btn-sm" data-app-don="${d.id}">Approve &amp; add</button><button class="btn btn-sm" data-rej-don="${d.id}">Reject</button></div>` : 'Reviewed'}</td></tr>`).join('')}
        </tbody></table></div>`;
      root.querySelectorAll('[data-app-don]').forEach((btn) => {
        btn.onclick = () => {
          const d = state.donations.find((x) => x.id === btn.dataset.appDon);
          if (!d) return;
          d.status = 'Approved';
          d.items.forEach((it, idx) => {
            state.books.unshift({ id: `B-${300 + state.books.length + idx}`, barcode: `LIB-${300 + idx}`, title: it.title, author: it.author, isbn: it.isbn || '978-000', category: it.category || 'General', shelf: 'D-01', totalCopies: it.quantity, availableCopies: it.quantity, isNewDonation: true, donationRef: d.id });
          });
          addAudit('Approve', `Donation ${d.id}`, [{ field: 'Status', before: 'Pending', after: 'Approved' }]);
          state.flash = { tone: 'ok', text: `Donation ${d.id} approved and added to catalog!` };
          render();
        };
      });
      root.querySelectorAll('[data-rej-don]').forEach((btn) => {
        btn.onclick = () => {
          const d = state.donations.find((x) => x.id === btn.dataset.rejDon);
          if (!d) return;
          d.status = 'Rejected';
          addAudit('Reject', `Donation ${d.id}`, [{ field: 'Status', before: 'Pending', after: 'Rejected' }]);
          state.flash = { tone: 'err', text: `Donation ${d.id} rejected.` };
          render();
        };
      });
      return;
    }
    if (path === '#/librarian/import-export') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Import / Export</h1></div>
        <div class="card" style="margin-bottom:16px;"><button id="exp-books" class="btn btn-primary">Export Books CSV</button></div>
        <div class="table-wrap"><table><thead><tr><th>File</th><th>Type</th><th>Rows</th><th>Result</th></tr></thead><tbody>
        ${state.importJobs.map((j) => `<tr><td>${esc(j.file)}</td><td>${j.type}</td><td>${j.rows}</td><td>${j.result}</td></tr>`).join('')}
        </tbody></table></div>`;
      document.getElementById('exp-books').onclick = () => {
        downloadCsv('liblib_books.csv', ['ID', 'Title', 'Author', 'Available', 'Total'], state.books.map((b) => [b.id, b.title, b.author, b.availableCopies, b.totalCopies]));
      };
      return;
    }

    // Admin Routes
    if (path === '#/admin') {
      root.innerHTML = `${flashHtml}<div class="page-header"><div><h1 class="page-title">Admin dashboard</h1><p class="page-subtitle">System overview and audit trail</p></div></div>
        <div class="stat-summary-row">
          <button class="stat-card" onclick="location.hash='#/admin/users'"><div class="stat-label">Users</div><div class="stat-value">${state.users.length}</div><div class="stat-hint">Registered accounts</div></button>
          <button class="stat-card" onclick="location.hash='#/librarian/circulation'"><div class="stat-label">Active loans</div><div class="stat-value">${state.loans.filter((l) => l.status !== 'Returned').length}</div><div class="stat-hint">7-day loan policy</div></button>
          <button class="stat-card" onclick="location.hash='#/librarian/overdue'"><div class="stat-label">Unpaid fines</div><div class="stat-value" style="color:var(--danger-red);">PHP ${state.fines.filter((f) => f.status === 'Unpaid').reduce((s, f) => s + f.amount, 0)}</div><div class="stat-hint">PHP 10 / overdue day</div></button>
          <button class="stat-card" onclick="location.hash='#/librarian/donations'"><div class="stat-label">Pending donations</div><div class="stat-value">${state.donations.filter((d) => d.status === 'Pending').length}</div><div class="stat-hint">Awaiting review</div></button>
        </div>
        <div class="grid-2" style="margin-bottom:20px;">
          <div class="table-wrap"><table><thead><tr><th>Time</th><th>User</th><th>Action</th></tr></thead><tbody>
          ${state.auditLog.slice(0, 5).map((a) => `<tr><td>${a.time}</td><td>${esc(a.user)}</td><td>${esc(a.action)} · ${esc(a.record)}</td></tr>`).join('')}
          </tbody></table></div>
          <div class="card">
            <h3 style="margin:0 0 10px;font-size:20px;">Library policy</h3>
            <ul style="margin:0;padding-left:20px;font-size:15px;color:var(--text-secondary);line-height:1.7;">
              <li>Loan period: <strong>7 days</strong> (max 3 active loans)</li>
              <li>Overdue fine: <strong>PHP 10/day</strong></li>
              <li>Reservation hold: <strong>2 days</strong> after return</li>
            </ul>
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          <a href="#/admin/audit" class="btn btn-primary">Open audit log</a>
          <a href="#/admin/reports" class="btn">View reports</a>
        </div>`;
      return;
    }
    if (path === '#/admin/users') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Users &amp; roles</h1></div>
        <div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody>
        ${state.users.map((u) => `<tr><td><strong>${esc(u.name)}</strong></td><td>${esc(u.email)}</td><td>${u.role}</td><td><span class="${badgeClass(u.status)}">${u.status}</span></td></tr>`).join('')}
        </tbody></table></div>`;
      return;
    }
    if (path === '#/admin/reports') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Reports</h1><button onclick="window.print()" class="btn">Print</button></div>
        <div class="table-wrap"><table><thead><tr><th>Metric</th><th>Value</th></tr></thead><tbody>
        <tr><td>Total books in catalog</td><td>${state.books.length}</td></tr>
        <tr><td>Active loans</td><td>${state.loans.filter((l) => l.status !== 'Returned').length}</td></tr>
        <tr><td>Unpaid fines</td><td>PHP ${state.fines.filter((f) => f.status === 'Unpaid').reduce((s, f) => s + f.amount, 0)}</td></tr>
        </tbody></table></div>`;
      return;
    }
    if (path === '#/admin/audit') {
      root.innerHTML = `${flashHtml}<div class="page-header"><h1 class="page-title">Audit log</h1></div>
        <div class="table-wrap"><table><thead><tr><th>Time</th><th>User</th><th>Action</th><th>Record</th></tr></thead><tbody>
        ${state.auditLog.map((a) => `<tr><td>${a.time}</td><td>${esc(a.user)}</td><td>${esc(a.action)}</td><td>${esc(a.record)}</td></tr>`).join('')}
        </tbody></table></div>`;
      return;
    }

    go(homeForRole(user.role));
  }

  // ---------- INIT CONTROLS ----------
  const sel = document.getElementById('music-select');
  if (sel) {
    sel.innerHTML = S.TRACKS.map((t) => `<option value="${t.id}">${esc(t.label)}</option>`).join('');
    sel.value = state.musicTrackId;
    sel.onchange = () => { state.musicTrackId = sel.value; syncMusicFrame(true); };
  }
  const musicBtn = document.getElementById('music-toggle-btn');
  if (musicBtn) {
    musicBtn.textContent = state.musicPlaying ? 'Pause' : 'Music';
    musicBtn.onclick = () => {
      state.musicPlaying = !state.musicPlaying;
      musicBtn.textContent = state.musicPlaying ? 'Pause' : 'Music';
      syncMusicFrame(false);
    };
  }
  const musicVol = document.getElementById('music-volume');
  if (musicVol) {
    musicVol.oninput = (e) => {
      state.musicVolume = Number(e.target.value);
      syncMusicFrame(false);
    };
  }
  const snowBtn = document.getElementById('snow-toggle-btn');
  if (snowBtn) {
    snowBtn.onclick = () => {
      state.snowOn = !state.snowOn;
      snowBtn.textContent = state.snowOn ? 'Snow: On' : 'Snow: Off';
      initSnow();
    };
  }
  const gooeyBtn = document.getElementById('gooey-fab-btn');
  const gooeyWrap = document.getElementById('gooey-fab-wrap');
  if (gooeyBtn && gooeyWrap) {
    gooeyBtn.onclick = () => {
      const isOpen = gooeyWrap.classList.toggle('open');
      gooeyBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    };
  }
  const alertsBtnEl = document.getElementById('alerts-btn');
  if (alertsBtnEl) alertsBtnEl.onclick = () => go('#/notifications');
  const logoutBtnEl = document.getElementById('logout-btn');
  if (logoutBtnEl) logoutBtnEl.onclick = () => { state.currentUserId = null; go('#/login'); };
  const mobileMenuBtnEl = document.getElementById('mobile-menu-btn');
  if (mobileMenuBtnEl) {
    mobileMenuBtnEl.onclick = () => {
      const sb = document.getElementById('app-sidebar');
      if (sb) sb.classList.toggle('open');
    };
  }

  window.addEventListener('pointerdown', () => {
    if (state.musicPlaying) syncMusicFrame(false);
  }, { once: true });
  window.addEventListener('hashchange', render);

  initSnow();
  renderLights();
  initSparkleTrail();
  syncMusicFrame(true);
  render();

  setInterval(() => {
    const h = window.location.hash;
    if (h === '#/member' || h === '#/login' || h === '#/admin') {
      state.heroSlide = (state.heroSlide + 1) % 6;
      const track = document.querySelector('.hero-carousel .hero-track');
      if (track) track.style.transform = `translateX(-${state.heroSlide * 100}%)`;
      document.querySelectorAll('.hero-carousel .hero-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === state.heroSlide);
      });
    }
  }, 4500);
})();
