// ================================================
//  SMARTLIB — Student Pages JS (student.js)
//  Shared logic for all 4 student pages
// ================================================

const SESSION_KEY = 'smartlib_session';
const AUTH_KEY    = 'smartlib_users';

const DOMAIN_ICONS = {
  mathematics:'∑', physics:'⚛', chemistry:'⚗', cs:'💻',
  electronics:'⚡', electrical:'🔌', mechanical:'⚙', civil:'🏗',
  drawing:'✏', environmental:'🌿', management:'📈'
};
const DOMAIN_LABELS = {
  mathematics:'Mathematics', physics:'Physics', chemistry:'Chemistry',
  cs:'Computer Science', electronics:'Electronics', electrical:'Electrical',
  mechanical:'Mechanical', civil:'Civil', drawing:'Eng. Drawing',
  environmental:'Environmental', management:'Management'
};

// ── Session helpers ─────────────────────────────
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
function clearSession() { localStorage.removeItem(SESSION_KEY); }

function requireStudent() {
  const s = getSession();
  if (!s) { window.location.href = 'index.html'; return null; }
  return s;
}

function logoutUser() {
  const s = getSession();
  clearSession();
  showToast(`See you, ${s?.name?.split(' ')[0] || 'Student'}! 👋`, 'success');
  setTimeout(() => { window.location.href = 'index.html'; }, 900);
}

// ── Sidebar helpers ─────────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function populateSidebar(session) {
  if (!session) return;
  const initials = session.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();

  const sbAvatar = document.getElementById('sbAvatar');
  const sbName   = document.getElementById('sbName');
  const sbId     = document.getElementById('sbId');
  const tAvatar  = document.getElementById('topbarAvatar');

  if (sbAvatar) sbAvatar.textContent = initials;
  if (sbName)   sbName.textContent   = session.name;
  if (sbId)     sbId.textContent     = session.studentId + (session.branch ? ' · ' + session.branch : '');
  if (tAvatar)  tAvatar.textContent  = initials;

  // Active reservation badge in sidebar
  const db      = getDB();
  const myActive = db.reservations.filter(r => r.studentId === session.studentId && r.status === 'active').length;
  const badge   = document.getElementById('sbResBadge');
  if (badge && myActive > 0) {
    badge.textContent = myActive;
    badge.classList.add('show');
  }
}

// ── HOURS REMAINING ─────────────────────────────
function hoursLeft(expiryISO) {
  const diff = new Date(expiryISO) - Date.now();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60));
}

// ════════════════════════════════════════════════
//  PAGE: DASHBOARD
// ════════════════════════════════════════════════
function initDashboard() {
  const session = requireStudent();
  if (!session) return;
  populateSidebar(session);

  const firstName = session.name.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const wb = document.getElementById('welcomeName');
  if (wb) wb.textContent = `${greeting}, ${firstName}!`;

  buildQuickStats(session);
  buildActiveReservations(session);
  buildDomainGlance();
}

function buildQuickStats(session) {
  const db     = getDB();
  const myRes  = db.reservations.filter(r => r.studentId === session.studentId);
  const active = myRes.filter(r => r.status === 'active').length;
  const total  = db.books.reduce((s,b) => s + b.copies, 0);
  const avail  = db.books.reduce((s,b) => s + b.available, 0);

  document.getElementById('quickStats').innerHTML = `
    <div class="qs-card">
      <div class="qs-icon gold">📌</div>
      <div><div class="qs-num">${active}</div><div class="qs-label">Active Holds</div></div>
    </div>
    <div class="qs-card">
      <div class="qs-icon teal">📋</div>
      <div><div class="qs-num">${myRes.length}</div><div class="qs-label">Total Reserved</div></div>
    </div>
    <div class="qs-card">
      <div class="qs-icon amber">📚</div>
      <div><div class="qs-num">${avail}</div><div class="qs-label">Books Available</div></div>
    </div>
    <div class="qs-card">
      <div class="qs-icon red">🏛️</div>
      <div><div class="qs-num">${total}</div><div class="qs-label">Total in Library</div></div>
    </div>
  `;
}

function buildActiveReservations(session) {
  const db   = getDB();
  const list = db.reservations
    .filter(r => r.studentId === session.studentId && r.status === 'active')
    .slice(-4).reverse();

  const cont = document.getElementById('activeRes');
  if (!list.length) {
    cont.innerHTML = `<div class="no-active">No active reservations.<br/><a href="student-find.html">Find a book →</a></div>`;
    return;
  }
  cont.innerHTML = list.map(r => {
    const h = hoursLeft(r.expiry);
    return `
      <div class="active-res-row">
        <div>
          <div class="arr-title">${r.bookTitle}</div>
          <div class="arr-sub">by ${r.author}</div>
          <div class="arr-loc">📍 Floor ${r.floor} · Shelf ${r.shelf}</div>
          <div class="arr-expiry">${h > 0 ? `Expires in ${h}h` : 'Expired'}</div>
        </div>
        ${h > 0
          ? '<span class="badge badge-available">Active</span>'
          : '<span class="badge badge-unavailable">Expired</span>'}
      </div>`;
  }).join('');
}

function buildDomainGlance() {
  const stats = getDomainStats();
  const cont  = document.getElementById('domainGlance');
  if (!cont) return;

  cont.innerHTML = Object.entries(stats).map(([domain, s]) => {
    const pct = s.total ? Math.round(s.available / s.total * 100) : 0;
    return `
      <a class="dg-card" href="catalog.html?domain=${domain}">
        <div class="dg-icon">${DOMAIN_ICONS[domain]||'📖'}</div>
        <div class="dg-bar-wrap">
          <div class="dg-label">${s.label}</div>
          <div class="dg-avail">${s.available} / ${s.total} available</div>
          <div class="dg-bar"><div class="dg-fill" style="width:${pct}%"></div></div>
        </div>
      </a>`;
  }).join('');
}

// ════════════════════════════════════════════════
//  PAGE: MY BOOKS (reservations)
// ════════════════════════════════════════════════
let allMyRes = [];
let currentFilter = 'all';
let myBooksPage = 1;
const myBooksPageSize = 5;
let currentMyBooksList = [];

function initMyBooks() {
  const session = requireStudent();
  if (!session) return;
  populateSidebar(session);

  const db = getDB();
  allMyRes = db.reservations
    .filter(r => r.studentId === session.studentId)
    .reverse();

  buildResStats(session, db);
  currentMyBooksList = allMyRes;
  renderMyBooks();
}

function buildResStats(session, db) {
  const myRes  = db.reservations.filter(r => r.studentId === session.studentId);
  const active = myRes.filter(r => r.status === 'active').length;
  const done   = myRes.length - active;

  document.getElementById('resStatsRow').innerHTML = `
    <div class="rs-card"><div class="rs-icon">📋</div><div><div class="rs-num">${myRes.length}</div><div class="rs-label">Total Reservations</div></div></div>
    <div class="rs-card"><div class="rs-icon">✅</div><div><div class="rs-num">${active}</div><div class="rs-label">Active Holds</div></div></div>
    <div class="rs-card"><div class="rs-icon">📦</div><div><div class="rs-num">${done}</div><div class="rs-label">Completed</div></div></div>
  `;
}

function filterRes(status, btn) {
  document.querySelectorAll('.ftab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentFilter = status;

  let list = allMyRes;
  if (status === 'active')  list = allMyRes.filter(r => r.status === 'active');
  if (status === 'expired') list = allMyRes.filter(r => r.status !== 'active');
  currentMyBooksList = list;
  myBooksPage = 1;
  renderMyBooks();
}

function renderMyBooks() {
  const grid  = document.getElementById('myBooksGrid');
  const empty = document.getElementById('emptyBooks');

  if (!currentMyBooksList.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    removeMyBooksPagination();
    return;
  }
  empty.style.display = 'none';

  const start = (myBooksPage - 1) * myBooksPageSize;
  const end = start + myBooksPageSize;
  const paginatedList = currentMyBooksList.slice(start, end);

  grid.innerHTML = paginatedList.map((r, i) => {
    const h      = hoursLeft(r.expiry);
    const active = r.status === 'active';
    const urgent = active && h <= 3;
    return `
      <div class="res-book-card ${active ? 'active-card' : 'expired-card'}" style="animation-delay:${i*0.05}s">
        <div>
          <div class="rbc-domain">${DOMAIN_ICONS[r.domain]||'📖'} ${DOMAIN_LABELS[r.domain]||'Library'}</div>
          <div class="rbc-title">${r.bookTitle}</div>
          <div class="rbc-author">by ${r.author}</div>
          <div class="rbc-meta">
            <div class="rbc-meta-item">📍 Floor <span>${r.floor}</span></div>
            <div class="rbc-meta-item">🗂 Shelf <span>${r.shelf}</span></div>
            <div class="rbc-meta-item">📅 <span>${formatDate(r.date)}</span></div>
            <div class="rbc-meta-item">🆔 <span>${r.id}</span></div>
          </div>
        </div>
        <div class="rbc-right">
          ${active
            ? '<span class="badge badge-available">Active</span>'
            : '<span class="badge badge-unavailable">Expired</span>'}
          <div class="rbc-expiry ${urgent ? 'urgent' : ''}">
            ${active
              ? (h > 0 ? `⏱ Expires in <strong>${h}h</strong>` : '⚠ Expired')
              : `Expired ${formatDate(r.expiry)}`}
          </div>
          <div class="rbc-expiry" style="margin-top:4px">Collect from front desk</div>
        </div>
      </div>`;
  }).join('');
  
  renderMyBooksPagination();
}

function renderMyBooksPagination() {
  let paginationContainer = document.getElementById('myBooksPaginationControls');
  if (!paginationContainer) {
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'myBooksPaginationControls';
    paginationContainer.className = 'pagination';
    paginationContainer.style.cssText = 'display:flex; justify-content:center; gap:15px; margin-top:30px; align-items:center; width:100%;';
    document.getElementById('myBooksGrid').parentNode.insertBefore(paginationContainer, document.getElementById('emptyBooks'));
  }
  
  const totalPages = Math.ceil(currentMyBooksList.length / myBooksPageSize);
  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }
  
  paginationContainer.innerHTML = `
    <button class="btn-primary" style="padding:8px 16px; ${myBooksPage === 1 ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeMyBooksPage(${myBooksPage - 1})">← Prev</button>
    <span style="font-weight:500;">Page ${myBooksPage} of ${totalPages}</span>
    <button class="btn-primary" style="padding:8px 16px; ${myBooksPage === totalPages ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeMyBooksPage(${myBooksPage + 1})">Next →</button>
  `;
}

function changeMyBooksPage(page) {
  const totalPages = Math.ceil(currentMyBooksList.length / myBooksPageSize);
  if (page >= 1 && page <= totalPages) {
    myBooksPage = page;
    renderMyBooks();
    window.scrollTo(0, 0);
  }
}

function removeMyBooksPagination() {
  const paginationContainer = document.getElementById('myBooksPaginationControls');
  if (paginationContainer) paginationContainer.innerHTML = '';
}

// ════════════════════════════════════════════════
//  PAGE: FIND BOOKS
// ════════════════════════════════════════════════
let findBooksPage = 1;
const findBooksPageSize = 10;
let currentFindBooksList = [];

function initFind() {
  const session = requireStudent();
  if (!session) return;
  populateSidebar(session);
  applyFindFilters();

  // URL param prefill
  const q = new URLSearchParams(location.search).get('q');
  if (q) { document.getElementById('findInput').value = q; applyFindFilters(); }
}

function applyFindFilters() {
  const db     = getDB();
  const q      = document.getElementById('findInput').value.toLowerCase().trim();
  const domain = document.getElementById('findDomain').value;
  const floor  = document.getElementById('findFloor').value;
  const avail  = document.getElementById('findAvail').value;

  const results = db.books.filter(b => {
    const matchQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
                       || b.domain.toLowerCase().includes(q) || b.isbn.includes(q)
                       || b.shelf.toLowerCase().includes(q);
    const matchD = domain === 'all' || b.domain === domain;
    const matchF = floor  === 'all' || b.floor == floor;
    const matchA = avail  === 'all' || b.available > 0;
    return matchQ && matchD && matchF && matchA;
  });

  document.getElementById('findClear').style.display = q ? 'block' : 'none';
  document.getElementById('findCount').textContent = `${results.length} result${results.length!==1?'s':''}`;

  currentFindBooksList = results;
  findBooksPage = 1;
  renderFindGrid();
}

function clearFind() {
  document.getElementById('findInput').value = '';
  applyFindFilters();
}

function renderFindGrid() {
  const grid  = document.getElementById('findGrid');
  const empty = document.getElementById('findEmpty');

  if (!currentFindBooksList.length) { 
    grid.innerHTML = ''; 
    empty.style.display = 'block'; 
    removeFindPagination();
    return; 
  }
  empty.style.display = 'none';

  const start = (findBooksPage - 1) * findBooksPageSize;
  const end = start + findBooksPageSize;
  const paginatedBooks = currentFindBooksList.slice(start, end);

  grid.innerHTML = paginatedBooks.map((b, i) => `
    <div class="find-book-card" style="animation-delay:${i*0.04}s">
      <div class="fbc-header">
        <div class="fbc-icon">${DOMAIN_ICONS[b.domain]||'📖'}</div>
        <div>
          <div class="fbc-title">${b.title}</div>
          <div class="fbc-author">by ${b.author}</div>
        </div>
      </div>
      <div class="fbc-meta">
        <div class="fbc-meta-item"><div class="fbc-meta-key">Floor</div><div class="fbc-meta-val">Floor ${b.floor}</div></div>
        <div class="fbc-meta-item"><div class="fbc-meta-key">Shelf</div><div class="fbc-meta-val">${b.shelf}</div></div>
        <div class="fbc-meta-item"><div class="fbc-meta-key">Copies</div><div class="fbc-meta-val">${b.copies}</div></div>
        <div class="fbc-meta-item"><div class="fbc-meta-key">Left</div><div class="fbc-meta-val" style="color:${b.available>0?'var(--teal)':'var(--red)'}">${b.available}</div></div>
      </div>
      <div class="fbc-footer">
        ${availabilityBadge(b)}
        <button class="fbc-reserve-btn"
          onclick="openReserveModal('${b.id}')"
          ${b.available===0?'disabled':''}>
          ${b.available>0?'📌 Reserve':'Unavailable'}
        </button>
      </div>
    </div>
  `).join('');
  
  renderFindPagination();
}

function renderFindPagination() {
  let paginationContainer = document.getElementById('findPaginationControls');
  if (!paginationContainer) {
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'findPaginationControls';
    paginationContainer.className = 'pagination';
    paginationContainer.style.cssText = 'display:flex; justify-content:center; gap:15px; margin-top:30px; align-items:center; width:100%;';
    document.getElementById('findGrid').parentNode.insertBefore(paginationContainer, document.getElementById('findEmpty'));
  }
  
  const totalPages = Math.ceil(currentFindBooksList.length / findBooksPageSize);
  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }
  
  paginationContainer.innerHTML = `
    <button class="btn-primary" style="padding:8px 16px; ${findBooksPage === 1 ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeFindPage(${findBooksPage - 1})">← Prev</button>
    <span style="font-weight:500;">Page ${findBooksPage} of ${totalPages}</span>
    <button class="btn-primary" style="padding:8px 16px; ${findBooksPage === totalPages ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeFindPage(${findBooksPage + 1})">Next →</button>
  `;
}

function changeFindPage(page) {
  const totalPages = Math.ceil(currentFindBooksList.length / findBooksPageSize);
  if (page >= 1 && page <= totalPages) {
    findBooksPage = page;
    renderFindGrid();
    window.scrollTo(0, 0);
  }
}

function removeFindPagination() {
  const paginationContainer = document.getElementById('findPaginationControls');
  if (paginationContainer) paginationContainer.innerHTML = '';
}

function openReserveModal(bookId) {
  const session = getSession();
  const db = getDB();
  const book = db.books.find(b => b.id === bookId);
  if (!book) return;

  document.getElementById('reserveModalContent').innerHTML = `
    <p class="section-tag" style="margin-bottom:8px">${DOMAIN_ICONS[book.domain]||'📖'} ${DOMAIN_LABELS[book.domain]||book.domain}</p>
    <div class="sm-book-title">${book.title}</div>
    <div class="sm-book-author">by ${book.author}</div>
    <div class="sm-loc-card">
      <div class="sm-loc-icon">📍</div>
      <div class="sm-loc-detail">
        <h4>Pick-up Location</h4>
        <p>Floor ${book.floor} · Shelf <strong>${book.shelf}</strong></p>
      </div>
    </div>
    <div class="sm-form">
      <div class="sm-field">
        <label>Your Name</label>
        <input type="text" id="rm-name" value="${session?.name||''}" readonly/>
      </div>
      <div class="sm-field">
        <label>Student ID</label>
        <input type="text" id="rm-id" value="${session?.studentId||''}" readonly/>
      </div>
      <div class="sm-field">
        <label>Email</label>
        <input type="text" id="rm-email" value="${session?.email||''}" readonly/>
      </div>
    </div>
    <p style="font-size:0.78rem;color:var(--text3);margin-top:14px;margin-bottom:0">
      ⏱ Book will be held for <strong>24 hours</strong>. Collect from the library front desk.
    </p>
    <div class="sm-actions">
      <button class="btn-outline" onclick="closeReserveModal()" style="flex:0 0 auto;padding:13px 20px">Cancel</button>
      <button class="btn-primary sm-confirm-btn" onclick="confirmReserve('${book.id}')">📌 Confirm Reservation</button>
    </div>
  `;

  document.getElementById('reserveModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeReserveModal() {
  document.getElementById('reserveModal').classList.remove('open');
  document.body.style.overflow = '';
}

function confirmReserve(bookId) {
  const session = getSession();
  if (!session) { window.location.href = 'index.html'; return; }

  const result = reserveBook(bookId, {
    name:  session.name,
    id:    session.studentId,
    email: session.email
  });

  if (!result.ok) { showToast(result.msg, 'error'); return; }

  closeReserveModal();
  showToast(`✅ "${result.reservation.bookTitle}" reserved! Pick up from Shelf ${result.reservation.shelf}.`, 'success');
  applyFindFilters(); // refresh grid
}

// ════════════════════════════════════════════════
//  PAGE: MY ACCOUNT
// ════════════════════════════════════════════════
function initAccount() {
  const session = requireStudent();
  if (!session) return;
  populateSidebar(session);
  renderAccountPage(session);
}

function renderAccountPage(session) {
  const initials = session.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  // Hero
  setEl('accAvatar',  initials);
  setEl('accName',    session.name);
  setEl('accSub',     `${session.studentId} · ${session.branch||'—'} · ${session.year||'—'}`);
  setEl('accEmail',   session.email);

  // Hero stats
  const db   = getDB();
  const myR  = db.reservations.filter(r => r.studentId === session.studentId);
  const act  = myR.filter(r => r.status === 'active').length;
  setEl('accHeroStats', `
    <div class="ahs-item"><div class="ahs-num">${myR.length}</div><div class="ahs-label">Reserved</div></div>
    <div class="ahs-item"><div class="ahs-num">${act}</div><div class="ahs-label">Active</div></div>
    <div class="ahs-item"><div class="ahs-num">${myR.length-act}</div><div class="ahs-label">Completed</div></div>
  `);

  // Form pre-fill
  setVal('af-name',   session.name);
  setVal('af-id',     session.studentId);
  setVal('af-email',  session.email);
  setVal('af-branch', session.branch||'');
  setVal('af-year',   session.year||'');
  setVal('af-phone',  session.phone||'');

  // Member tag
  setEl('memberTag', session.joined
    ? 'Member since ' + new Date(session.joined).getFullYear()
    : 'Student');

  // ID Card
  setEl('idCardAvatar',  initials);
  setEl('idCardName',    session.name);
  setEl('idCardSub',     `${session.branch||'—'} · ${session.year||'—'}`);
  setEl('idCardId',      session.studentId);
  setEl('idCardBranch',  session.branch||'—');
  setEl('idCardYear',    session.year||'—');
  setEl('idCardJoined',  session.joined
    ? new Date(session.joined).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
    : '—');

  // Barcode decoration
  const barcodeEl = document.getElementById('idCardBarcode');
  if (barcodeEl) {
    // Generate pseudo-barcode from student ID
    const seed = session.studentId || 'SMLIB';
    let bars = '';
    for (let i = 0; i < 32; i++) {
      const w = (seed.charCodeAt(i % seed.length) % 3) + 1;
      bars += `<div style="width:${w}px;opacity:${0.5 + (i%3)*0.2}"></div>`;
    }
    barcodeEl.innerHTML = bars;
  }
  setEl('idCardBarcodeNum', session.studentId);

  // Activity summary
  setEl('activitySummary', `
    <div class="activity-row"><span class="act-label">Total Reservations</span><span class="act-val">${myR.length}</span></div>
    <div class="activity-row"><span class="act-label">Active Holds</span><span class="act-val">${act}</span></div>
    <div class="activity-row"><span class="act-label">Completed Pickups</span><span class="act-val">${myR.length - act}</span></div>
    <div class="activity-row"><span class="act-label">Account Status</span><span class="act-val" style="color:var(--teal)">✓ Active</span></div>
    <div class="activity-row"><span class="act-label">Member Since</span><span class="act-val">${session.joined ? new Date(session.joined).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}) : '—'}</span></div>
  `);
}

function saveAccountInfo() {
  const session = getSession();
  const name    = document.getElementById('af-name').value.trim();
  const email   = document.getElementById('af-email').value.trim();
  const branch  = document.getElementById('af-branch').value;
  const year    = document.getElementById('af-year').value;
  const phone   = document.getElementById('af-phone').value.trim();

  if (!name || !email) { showToast('Name and email are required', 'error'); return; }

  const users   = JSON.parse(localStorage.getItem(AUTH_KEY) || '[]');
  const idx     = users.findIndex(u => u.studentId === session.studentId);
  if (idx === -1) { showToast('Account not found', 'error'); return; }

  users[idx] = { ...users[idx], name, email, branch, year, phone };
  localStorage.setItem(AUTH_KEY, JSON.stringify(users));

  const updated = { ...session, name, email, branch, year, phone };
  localStorage.setItem(SESSION_KEY, JSON.stringify(updated));

  renderAccountPage(updated);
  populateSidebar(updated);
  showToast('Profile updated successfully!', 'success');
}

function changePassword() {
  const session  = getSession();
  const oldPass  = document.getElementById('af-old-pass').value;
  const newPass  = document.getElementById('af-new-pass').value;
  const confPass = document.getElementById('af-confirm-pass').value;

  if (!oldPass)  { showToast('Enter your current password', 'error'); return; }
  if (!newPass || newPass.length < 6) { showToast('New password must be at least 6 characters', 'error'); return; }
  if (newPass !== confPass) { showToast('Passwords do not match', 'error'); return; }

  const users = JSON.parse(localStorage.getItem(AUTH_KEY) || '[]');
  const idx   = users.findIndex(u => u.studentId === session.studentId);
  if (idx === -1) { showToast('Account not found', 'error'); return; }

  if (users[idx].password !== btoa(oldPass)) { showToast('Current password is incorrect', 'error'); return; }

  users[idx].password = btoa(newPass);
  localStorage.setItem(AUTH_KEY, JSON.stringify(users));

  ['af-old-pass', 'af-new-pass', 'af-confirm-pass'].forEach(id => { document.getElementById(id).value = ''; });
  document.getElementById('accStrengthFill').style.width = '0%';
  document.getElementById('accStrengthLabel').textContent = '';
  showToast('Password changed successfully!', 'success');
}

function checkAccStrength() {
  const val   = document.getElementById('af-new-pass').value;
  const fill  = document.getElementById('accStrengthFill');
  const label = document.getElementById('accStrengthLabel');
  let score = 0;
  if (val.length >= 6)  score++;
  if (val.length >= 10) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const levels = [
    {pct:0,color:'transparent',text:''},
    {pct:20,color:'var(--red)',text:'Weak'},
    {pct:40,color:'var(--amber)',text:'Fair'},
    {pct:70,color:'#7cc47c',text:'Good'},
    {pct:90,color:'var(--teal)',text:'Strong'},
    {pct:100,color:'var(--teal)',text:'Very Strong'},
  ];
  const lvl = levels[Math.min(score,5)];
  fill.style.width = lvl.pct + '%';
  fill.style.background = lvl.color;
  label.textContent = lvl.text;
  label.style.color = lvl.color;
}

function togglePassField(id, btn) {
  const el = document.getElementById(id);
  el.type = el.type === 'password' ? 'text' : 'password';
  btn.textContent = el.type === 'password' ? '👁' : '🙈';
}

function clearMyReservations() {
  const session = getSession();
  if (!confirm('This will clear all your reservations from this device. Continue?')) return;
  const db = getDB();
  // Mark all as expired (restore book availability)
  db.reservations.forEach(r => {
    if (r.studentId === session.studentId && r.status === 'active') {
      const book = db.books.find(b => b.id === r.bookId);
      if (book) book.available = Math.min(book.copies, book.available + 1);
      r.status = 'cleared';
    }
  });
  saveData(db);
  renderAccountPage(session);
  showToast('Your reservations have been cleared.', 'success');
}

// ── Utils ────────────────────────────────────────
function setEl(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}
function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}
