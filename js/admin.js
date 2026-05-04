
const DOMAIN_ICONS = {mathematics:'∑',physics:'⚛',chemistry:'⚗',cs:'💻',electronics:'⚡',electrical:'🔌',mechanical:'⚙',civil:'🏗',drawing:'✏',environmental:'🌿',management:'📈'};
const DOMAIN_LABELS = {mathematics:'Mathematics',physics:'Physics',chemistry:'Chemistry',cs:'Computer Science',electronics:'Electronics',electrical:'Electrical',mechanical:'Mechanical',civil:'Civil',drawing:'Eng. Drawing',environmental:'Environmental',management:'Management'};

document.addEventListener('DOMContentLoaded', () => {
  // Check URL hash for direct tab
  const hash = location.hash.replace('#','');
  if (['add-book','inventory','reservations','dashboard'].includes(hash)) switchTab(hash);
  else { loadDashboard(); }
});

function switchTab(tab) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.anav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`panel-${tab}`).classList.add('active');

  // Find button by matching text or id
  document.querySelectorAll('.anav-btn').forEach(b => {
    if (b.getAttribute('onclick') === `switchTab('${tab}')`) b.classList.add('active');
  });

  location.hash = tab;

  if (tab === 'dashboard') loadDashboard();
  else if (tab === 'inventory') loadInventory();
  else if (tab === 'reservations') loadAllReservations();
}

// ── DASHBOARD ──────────────────────────────────
function loadDashboard() {
  const db    = getDB();
  const stats = getDomainStats();
  const totalCopies  = db.books.reduce((s,b) => s+b.copies, 0);
  const totalAvail   = db.books.reduce((s,b) => s+b.available, 0);
  const activeRes    = db.reservations.filter(r=>r.status==='active').length;
  const totalTitles  = db.books.length;

  document.getElementById('dashStats').innerHTML = `
    <div class="ds-card"><div class="ds-card-icon">📚</div><div class="ds-card-num">${totalCopies}</div><div class="ds-card-label">Total Copies</div><div class="ds-card-delta">↑ ${totalTitles} unique titles</div></div>
    <div class="ds-card"><div class="ds-card-icon">✅</div><div class="ds-card-num">${totalAvail}</div><div class="ds-card-label">Available Now</div><div class="ds-card-delta">${Math.round(totalAvail/totalCopies*100)}% available</div></div>
    <div class="ds-card"><div class="ds-card-icon">📌</div><div class="ds-card-num">${activeRes}</div><div class="ds-card-label">Active Reservations</div><div class="ds-card-delta">Last 24h</div></div>
    <div class="ds-card"><div class="ds-card-icon">🏛️</div><div class="ds-card-num">3</div><div class="ds-card-label">Floors</div><div class="ds-card-delta">48 shelves total</div></div>
  `;

  // Domain breakdown
  const maxTotal = Math.max(...Object.values(stats).map(s=>s.total));
  document.getElementById('domainBreakdown').innerHTML = Object.entries(stats).map(([d,s]) => `
    <div class="breakdown-row">
      <span class="br-label">${DOMAIN_ICONS[d]||'📖'} ${s.label}</span>
      <div class="br-bar"><div class="br-fill" style="width:${Math.round(s.available/Math.max(s.total,1)*100)*(s.total/maxTotal)}%"></div></div>
      <span class="br-num">${s.available}/${s.total}</span>
    </div>
  `).join('');

  // Recent reservations
  const recent = [...db.reservations].reverse().slice(0, 6);
  document.getElementById('recentRes').innerHTML = recent.length ? recent.map(r => `
    <div class="res-row">
      <div>
        <div class="rr-title">${r.bookTitle}</div>
        <div class="rr-sub">${r.studentName} · ${r.studentId}</div>
      </div>
      <span class="badge badge-available">Active</span>
    </div>
  `).join('') : '<div class="no-data">No reservations yet</div>';
}

// ── INVENTORY ──────────────────────────────────
let inventoryPage = 1;
const inventoryPageSize = 10;
let currentInventoryList = [];

function loadInventory() {
  inventoryPage = 1;
  filterInventory();
}

function filterInventory() {
  const q      = (document.getElementById('invSearch')?.value||'').toLowerCase();
  const domain = document.getElementById('invDomain')?.value || 'all';
  const db     = getDB();

  let books = db.books.filter(b => {
    const matchQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    const matchD = domain === 'all' || b.domain === domain;
    return matchQ && matchD;
  });

  currentInventoryList = books;
  inventoryPage = 1;
  renderInventory();
}

function renderInventory() {
  const start = (inventoryPage - 1) * inventoryPageSize;
  const end = start + inventoryPageSize;
  const paginatedBooks = currentInventoryList.slice(start, end);

  document.getElementById('invBody').innerHTML = paginatedBooks.map(b => `
    <tr id="inv-row-${b.id}">
      <td>
        <div class="inv-title">${b.title}</div>
        <div class="inv-author">by ${b.author}</div>
      </td>
      <td><span class="inv-domain-badge">${DOMAIN_ICONS[b.domain]||'📖'} ${DOMAIN_LABELS[b.domain]||b.domain}</span></td>
      <td><span class="inv-loc">F${b.floor} · ${b.shelf}</span></td>
      <td style="text-align:center;font-weight:600">${b.copies}</td>
      <td style="text-align:center">${availabilityBadge(b)}</td>
      <td style="text-align:center">
        <div class="adjust-group">
          <button class="adj-btn" onclick="adjustCopies('${b.id}', -1)" title="Remove a copy">−</button>
          <span class="adj-count" id="ac-${b.id}">${b.copies}</span>
          <button class="adj-btn" onclick="adjustCopies('${b.id}', 1)" title="Add a copy">+</button>
        </div>
      </td>
      <td>
        <button class="del-btn" onclick="confirmDelete('${b.id}', '${b.title.replace(/'/g,"\\'")}')">🗑</button>
      </td>
    </tr>
  `).join('');
  
  renderInventoryPagination();
}

function renderInventoryPagination() {
  let paginationContainer = document.getElementById('inventoryPaginationControls');
  if (!paginationContainer) {
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'inventoryPaginationControls';
    paginationContainer.className = 'pagination';
    paginationContainer.style.cssText = 'display:flex; justify-content:center; gap:15px; margin-top:20px; margin-bottom:20px; align-items:center; width:100%;';
    const invCard = document.getElementById('invTable').parentNode;
    invCard.parentNode.insertBefore(paginationContainer, invCard.nextSibling);
  }
  
  const totalPages = Math.ceil(currentInventoryList.length / inventoryPageSize);
  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }
  
  paginationContainer.innerHTML = `
    <button class="btn-primary" style="padding:8px 16px; ${inventoryPage === 1 ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeInventoryPage(${inventoryPage - 1})">← Prev</button>
    <span style="font-weight:500;">Page ${inventoryPage} of ${totalPages}</span>
    <button class="btn-primary" style="padding:8px 16px; ${inventoryPage === totalPages ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeInventoryPage(${inventoryPage + 1})">Next →</button>
  `;
}

function changeInventoryPage(page) {
  const totalPages = Math.ceil(currentInventoryList.length / inventoryPageSize);
  if (page >= 1 && page <= totalPages) {
    inventoryPage = page;
    renderInventory();
    document.getElementById('panel-inventory').scrollIntoView({ behavior:'smooth', block:'start' });
  }
}

function adjustCopies(bookId, delta) {
  const ok = updateBookCount(bookId, delta);
  if (ok) {
    const db = getDB();
    const b = db.books.find(b => b.id === bookId);
    if (b) {
      document.getElementById(`ac-${bookId}`).textContent = b.copies;
      // Refresh row
      filterInventory();
      showToast(`Copies updated: ${b.copies} total`, 'success');
    }
  } else {
    showToast('Cannot reduce below 0', 'error');
  }
}

function confirmDelete(bookId, title) {
  document.getElementById('confirmTitle').textContent = 'Delete Book?';
  document.getElementById('confirmMsg').textContent   = `Remove "${title}" from the catalog? This cannot be undone.`;
  document.getElementById('confirmOk').onclick = () => {
    deleteBook(bookId);
    closeConfirm();
    filterInventory();
    showToast('Book removed from catalog', 'success');
  };
  document.getElementById('confirmModal').classList.add('open');
}

function confirmReset() {
  document.getElementById('confirmTitle').textContent = 'Reset All Data?';
  document.getElementById('confirmMsg').textContent   = 'This will reset all books and reservations to default. Are you sure?';
  document.getElementById('confirmOk').onclick = () => {
    resetDB();
    closeConfirm();
    loadDashboard();
    switchTab('dashboard');
    showToast('Data reset to default', 'success');
  };
  document.getElementById('confirmModal').classList.add('open');
}

function closeConfirm() {
  document.getElementById('confirmModal').classList.remove('open');
}

// ── ADD BOOK ──────────────────────────────────
function submitAddBook() {
  const title  = document.getElementById('ab-title').value.trim();
  const author = document.getElementById('ab-author').value.trim();
  const domain = document.getElementById('ab-domain').value;
  const floor  = document.getElementById('ab-floor').value;
  const shelf  = document.getElementById('ab-shelf').value.trim();
  const copies = document.getElementById('ab-copies').value;

  let ok = true;
  ['ab-title','ab-author','ab-domain','ab-floor','ab-shelf','ab-copies'].forEach(id => {
    const el = document.getElementById(id);
    if (!el.value.trim()) { el.classList.add('error'); ok=false; }
    else el.classList.remove('error');
  });
  if (!ok) { showToast('Please fill all required fields', 'error'); return; }

  const book = addBook({
    title, author, domain,
    floor: parseInt(floor),
    shelf,
    copies: parseInt(copies),
    isbn: document.getElementById('ab-isbn').value.trim() || '—'
  });

  showToast(`"${title}" added successfully!`, 'success');
  ['ab-title','ab-author','ab-isbn','ab-shelf','ab-copies'].forEach(id => document.getElementById(id).value='');
  document.getElementById('ab-domain').value = '';
  document.getElementById('ab-floor').value  = '';
  document.getElementById('ab-copies').value = '1';
}

// ── RESERVATIONS ──────────────────────────────
let adminResPage = 1;
const adminResPageSize = 10;
let currentAdminResList = [];

function loadAllReservations() {
  const db = getDB();
  currentAdminResList = [...db.reservations].reverse();
  adminResPage = 1;
  renderAdminReservations();
}

function renderAdminReservations() {
  const cont = document.getElementById('allReservations');
  if (!currentAdminResList.length) {
    cont.innerHTML = '<div class="admin-card"><div class="no-data">No reservations yet.</div></div>';
    removeAdminResPagination();
    return;
  }

  const start = (adminResPage - 1) * adminResPageSize;
  const end = start + adminResPageSize;
  const paginatedRes = currentAdminResList.slice(start, end);

  cont.innerHTML = paginatedRes.map(r => `
    <div class="res-full-card">
      <div>
        <div class="rfc-title">${r.bookTitle}</div>
        <div class="rfc-sub">by ${r.author}</div>
        <div class="rfc-meta">
          <span>👤 ${r.studentName} · ${r.studentId}</span>
          <span>📧 ${r.studentEmail}</span>
          <span class="rfc-loc">📍 Floor ${r.floor} · Shelf ${r.shelf}</span>
          <span>🕐 Expires: ${formatDate(r.expiry)}</span>
        </div>
      </div>
      <div>${r.status==='active'?'<span class="badge badge-available">Active</span>':'<span class="badge badge-unavailable">Expired</span>'}</div>
    </div>
  `).join('');
  
  renderAdminResPagination();
}

function renderAdminResPagination() {
  let paginationContainer = document.getElementById('adminResPaginationControls');
  if (!paginationContainer) {
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'adminResPaginationControls';
    paginationContainer.className = 'pagination';
    paginationContainer.style.cssText = 'display:flex; justify-content:center; gap:15px; margin-top:20px; margin-bottom:20px; align-items:center; width:100%;';
    document.getElementById('allReservations').parentNode.appendChild(paginationContainer);
  }
  
  const totalPages = Math.ceil(currentAdminResList.length / adminResPageSize);
  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }
  
  paginationContainer.innerHTML = `
    <button class="btn-primary" style="padding:8px 16px; ${adminResPage === 1 ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeAdminResPage(${adminResPage - 1})">← Prev</button>
    <span style="font-weight:500;">Page ${adminResPage} of ${totalPages}</span>
    <button class="btn-primary" style="padding:8px 16px; ${adminResPage === totalPages ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeAdminResPage(${adminResPage + 1})">Next →</button>
  `;
}

function changeAdminResPage(page) {
  const totalPages = Math.ceil(currentAdminResList.length / adminResPageSize);
  if (page >= 1 && page <= totalPages) {
    adminResPage = page;
    renderAdminReservations();
    document.getElementById('panel-reservations').scrollIntoView({ behavior:'smooth', block:'start' });
  }
}

function removeAdminResPagination() {
  const paginationContainer = document.getElementById('adminResPaginationControls');
  if (paginationContainer) paginationContainer.innerHTML = '';
}

function toggleMenu() { document.querySelector('.nav-links').classList.toggle('open'); }
