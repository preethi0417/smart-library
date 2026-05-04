// CATALOG PAGE JS
if (typeof DOMAIN_ICONS === 'undefined') {
  window.DOMAIN_ICONS = {mathematics:'∑',physics:'⚛',chemistry:'⚗',cs:'💻',electronics:'⚡',electrical:'🔌',mechanical:'⚙',civil:'🏗',drawing:'✏',environmental:'🌿',management:'📈'};
}

let currentDomain = 'all';
let currentCatalogPage = 1;
const catalogPageSize = 3; // domains per page

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(location.search);
  if (params.get('domain')) currentDomain = params.get('domain');

  buildSummary();
  buildTabs();
  renderSections();
});

function buildSummary() {
  const stats = getDomainStats();
  const row   = document.getElementById('summaryRow');
  const db    = getDB();
  const totalCopies = db.books.reduce((s,b) => s + b.copies, 0);
  const totalAvail  = db.books.reduce((s,b) => s + b.available, 0);

  // All card
  const pct = Math.round(totalAvail / totalCopies * 100);
  let html = `
    <div class="summary-card ${currentDomain==='all'?'active':''}" onclick="switchDomain('all')">
      <div class="sc-icon">📚</div>
      <div class="sc-label">All Books</div>
      <div class="sc-total">${totalCopies}</div>
      <div class="sc-avail">${totalAvail} available</div>
      <div class="sc-bar"><div class="sc-fill" style="width:${pct}%"></div></div>
    </div>
  `;

  Object.entries(stats).forEach(([domain, s]) => {
    const p = s.total ? Math.round(s.available / s.total * 100) : 0;
    html += `
      <div class="summary-card ${currentDomain===domain?'active':''}" onclick="switchDomain('${domain}')">
        <div class="sc-icon">${DOMAIN_ICONS[domain]||'📖'}</div>
        <div class="sc-label">${s.label}</div>
        <div class="sc-total">${s.total}</div>
        <div class="sc-avail">${s.available} available</div>
        <div class="sc-bar"><div class="sc-fill" style="width:${p}%"></div></div>
      </div>
    `;
  });
  row.innerHTML = html;
}

function buildTabs() {
  const db  = getDB();
  const bar = document.getElementById('tabBar');
  const domains = ['all', ...new Set(db.books.map(b => b.domain))];
  bar.innerHTML = domains.map(d => {
    const label = d === 'all' ? 'All Subjects' : (getDomainStats()[d]?.label || d);
    return `<button class="tab-btn ${currentDomain===d?'active':''}" onclick="switchDomain('${d}')">${label}</button>`;
  }).join('');
}

function switchDomain(domain) {
  currentDomain = domain;
  currentCatalogPage = 1;
  buildSummary();
  buildTabs();
  renderSections();
  document.getElementById('domainSections').scrollIntoView({ behavior:'smooth', block:'start' });
}

function renderSections() {
  const db     = getDB();
  const stats  = getDomainStats();
  const container = document.getElementById('domainSections');

  const domains = currentDomain === 'all'
    ? Object.keys(stats)
    : [currentDomain];

  const totalPages = Math.ceil(domains.length / catalogPageSize);
  const start = (currentCatalogPage - 1) * catalogPageSize;
  const paginatedDomains = domains.slice(start, start + catalogPageSize);

  container.innerHTML = paginatedDomains.map((domain, idx) => {
    const s     = stats[domain];
    const books = db.books.filter(b => b.domain === domain);
    if (!books.length) return '';

    const rows = books.map(b => `
      <tr>
        <td>
          <div class="td-title">${b.title}</div>
          <div class="td-author">by ${b.author}</div>
        </td>
        <td><span class="td-location">F${b.floor} · ${b.shelf}</span></td>
        <td style="text-align:center">${b.copies}</td>
        <td style="text-align:center">
          <span class="avail-num ${b.available>3?'good':b.available>0?'low':'none'}">${b.available}</span>
        </td>
        <td>${availabilityBadge(b)}</td>
        <td>
          <a href="${location.pathname.includes('student-') ? 'student-reserve.html' : 'reserve-book.html'}?book=${b.id}" class="btn-primary" style="padding:7px 16px;font-size:0.8rem;${b.available===0?'opacity:0.4;pointer-events:none':''}">
            Reserve
          </a>
        </td>
      </tr>
    `).join('');

    return `
      <div class="domain-section" style="animation-delay:${idx*0.06}s">
        <div class="domain-section-header">
          <div class="ds-icon">${DOMAIN_ICONS[domain]||'📖'}</div>
          <div>
            <div class="ds-title">${s.label}</div>
            <div class="ds-subtitle">Floor ${s.floor} · ${s.books} titles</div>
          </div>
          <div class="ds-meta">
            <div class="ds-big">${s.available}</div>
            <div class="ds-small">of ${s.total} available</div>
          </div>
        </div>
        <div class="table-wrap">
          <table class="domain-books-table">
            <thead>
              <tr>
                <th>Book</th>
                <th>Location</th>
                <th style="text-align:center">Copies</th>
                <th style="text-align:center">Available</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }).join('');
  
  renderCatalogPagination(totalPages);
}

function renderCatalogPagination(totalPages) {
  let paginationContainer = document.getElementById('catalogPaginationControls');
  if (!paginationContainer) {
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'catalogPaginationControls';
    paginationContainer.className = 'pagination';
    paginationContainer.style.cssText = 'display:flex; justify-content:center; gap:15px; margin-top:30px; margin-bottom:50px; align-items:center; width:100%;';
    const domainSections = document.getElementById('domainSections');
    domainSections.parentNode.insertBefore(paginationContainer, domainSections.nextSibling);
  }
  
  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }
  
  paginationContainer.innerHTML = `
    <button class="btn-primary" style="padding:8px 16px; ${currentCatalogPage === 1 ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeCatalogPage(${currentCatalogPage - 1})">← Prev</button>
    <span style="font-weight:500;">Page ${currentCatalogPage} of ${totalPages}</span>
    <button class="btn-primary" style="padding:8px 16px; ${currentCatalogPage === totalPages ? 'opacity:0.5;pointer-events:none;' : ''}" onclick="changeCatalogPage(${currentCatalogPage + 1})">Next →</button>
  `;
}

function changeCatalogPage(page) {
  currentCatalogPage = page;
  renderSections();
  document.getElementById('domainSections').scrollIntoView({ behavior:'smooth', block:'start' });
}

function toggleMenu() { document.querySelector('.nav-links').classList.toggle('open'); }
