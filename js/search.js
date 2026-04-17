// SEARCH PAGE JS

const DOMAIN_ICONS = {
  mathematics:'∑', physics:'⚛', chemistry:'⚗', cs:'💻',
  electronics:'⚡', electrical:'🔌', mechanical:'⚙', civil:'🏗',
  drawing:'✏', environmental:'🌿', management:'📈'
};

let allBooks = [];
let currentBook = null;

document.addEventListener('DOMContentLoaded', () => {
  allBooks = getDB().books;
  renderBooks(allBooks);

  const input = document.getElementById('searchInput');
  input.addEventListener('input', applyFilters);

  // URL param
  const params = new URLSearchParams(location.search);
  if (params.get('q')) { input.value = params.get('q'); applyFilters(); }
});

function applyFilters() {
  const q      = document.getElementById('searchInput').value.toLowerCase().trim();
  const domain = document.getElementById('domainFilter').value;
  const floor  = document.getElementById('floorFilter').value;
  const avail  = document.getElementById('availFilter').value;

  let results = allBooks.filter(b => {
    const matchQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
                      || b.domain.toLowerCase().includes(q) || b.isbn.includes(q)
                      || b.shelf.toLowerCase().includes(q);
    const matchD = domain === 'all' || b.domain === domain;
    const matchF = floor  === 'all' || b.floor == floor;
    const matchA = avail  === 'all' || (avail==='available' ? b.available > 0 : b.available === 0);
    return matchQ && matchD && matchF && matchA;
  });

  renderBooks(results);
  document.getElementById('clearBtn').style.display = q ? 'block' : 'none';
}

function clearSearch() {
  document.getElementById('searchInput').value = '';
  applyFilters();
}

function renderBooks(books) {
  const grid  = document.getElementById('resultsGrid');
  const empty = document.getElementById('emptyState');
  document.getElementById('resultCount').textContent = `${books.length} result${books.length!==1?'s':''}`;

  if (books.length === 0) { grid.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';

  grid.innerHTML = books.map((b,i) => `
    <div class="book-card" onclick="openModal('${b.id}')" style="animation-delay:${i*0.04}s">
      <div class="book-card-header">
        <div class="book-domain-icon">${DOMAIN_ICONS[b.domain]||'📖'}</div>
        <div>
          <div class="book-title">${b.title}</div>
          <div class="book-author">by ${b.author}</div>
        </div>
      </div>
      <div class="book-meta">
        <div class="meta-item">
          <div class="meta-key">Floor</div>
          <div class="meta-val">Floor ${b.floor}</div>
        </div>
        <div class="meta-item">
          <div class="meta-key">Shelf</div>
          <div class="meta-val">${b.shelf}</div>
        </div>
        <div class="meta-item">
          <div class="meta-key">Total</div>
          <div class="meta-val">${b.copies} copies</div>
        </div>
        <div class="meta-item">
          <div class="meta-key">Status</div>
          <div class="meta-val">${b.available > 0 ? b.available + ' left' : 'Taken'}</div>
        </div>
      </div>
      <div class="book-card-footer">
        ${availabilityBadge(b)}
        <button class="reserve-btn" onclick="event.stopPropagation(); quickReserve('${b.id}')" ${b.available===0?'disabled':''}>
          ${b.available > 0 ? 'Reserve' : 'Unavailable'}
        </button>
      </div>
    </div>
  `).join('');
}

function openModal(bookId) {
  const db   = getDB();
  currentBook = db.books.find(b => b.id === bookId);
  if (!currentBook) return;
  const b = currentBook;

  document.getElementById('modalContent').innerHTML = `
    <p class="section-tag" style="margin-bottom:8px">${DOMAIN_ICONS[b.domain]||'📖'} ${b.domain.toUpperCase()}</p>
    <h2 class="modal-book-title">${b.title}</h2>
    <p class="modal-book-author">by ${b.author}</p>
    <div class="modal-info-grid">
      <div class="modal-info-item"><div class="key">ISBN</div><div class="val">${b.isbn||'—'}</div></div>
      <div class="modal-info-item"><div class="key">Copies</div><div class="val">${b.copies}</div></div>
      <div class="modal-info-item"><div class="key">Available</div><div class="val" style="color:${b.available>0?'var(--teal)':'var(--red)'}">${b.available}</div></div>
      <div class="modal-info-item"><div class="key">Status</div><div class="val">${availabilityBadge(b)}</div></div>
    </div>
    <div class="location-card">
      <div class="loc-icon">📍</div>
      <div class="loc-details">
        <h4>Location</h4>
        <p>Floor ${b.floor} · Shelf <strong>${b.shelf}</strong></p>
      </div>
    </div>
    <div class="modal-actions">
      <a href="reserve-book.html?book=${b.id}" class="btn-primary modal-reserve-btn" style="${b.available===0?'opacity:0.4;pointer-events:none':''};text-align:center">
        ${b.available > 0 ? '📌 Reserve This Book' : '✕ Not Available'}
      </a>
    </div>
  `;

  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function quickReserve(bookId) {
  location.href = `reserve-book.html?book=${bookId}`;
}

function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('open');
}