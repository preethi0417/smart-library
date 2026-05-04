// RESERVE PAGE JS
const DOMAIN_ICONS = {mathematics:'∑',physics:'⚛',chemistry:'⚗',cs:'💻',electronics:'⚡',electrical:'🔌',mechanical:'⚙',civil:'🏗',drawing:'✏',environmental:'🌿',management:'📈'};

let selectedBookId = null;

document.addEventListener('DOMContentLoaded', () => {
  loadReservations();

  // Pre-select from URL
  const params = new URLSearchParams(location.search);
  const bid = params.get('book');
  if (bid) {
    const db   = getDB();
    const book = db.books.find(b => b.id === bid);
    if (book) selectBook(book);
    else showAllBooks();
  } else {
    showAllBooks();
  }

  // Search listener
  document.getElementById('bookSearchInput').addEventListener('input', e => {
    filterBooks(e.target.value);
  });
});

function showAllBooks() {
  filterBooks('');
}

function filterBooks(q) {
  const db = getDB();
  const q2 = q.toLowerCase().trim();
  const books = q2 ? db.books.filter(b => b.title.toLowerCase().includes(q2) || b.author.toLowerCase().includes(q2) || b.domain.toLowerCase().includes(q2)) : db.books;
  renderPicker(books.slice(0, 20));
}

function renderPicker(books) {
  const container = document.getElementById('bookPickerResults');
  if (!selectedBookId) {
    container.innerHTML = books.length ? books.map(b => `
      <div class="picker-item ${b.available===0?'unavailable':''}" onclick="${b.available>0?`selectBookById('${b.id}')`:''}" >
        <div>
          <div class="picker-title">${DOMAIN_ICONS[b.domain]||'📖'} ${b.title}</div>
          <div class="picker-sub">by ${b.author} · Floor ${b.floor}, Shelf ${b.shelf}</div>
        </div>
        <div class="picker-badge">${availabilityBadge(b)}</div>
      </div>
    `).join('') : '<p style="color:var(--text3);font-size:0.85rem;padding:12px 0">No books found</p>';
  }
}

function selectBookById(id) {
  const db   = getDB();
  const book = db.books.find(b => b.id === id);
  if (book) selectBook(book);
}

function selectBook(book) {
  selectedBookId = book.id;
  document.getElementById('bookPickerResults').innerHTML = '';
  document.getElementById('bookSearchInput').style.display = 'none';

  const preview = document.getElementById('selectedPreview');
  document.getElementById('previewInner').innerHTML = `
    <div class="b-title">${DOMAIN_ICONS[book.domain]||'📖'} ${book.title}</div>
    <div class="b-sub">by ${book.author}</div>
    <div class="b-loc">📍 Floor ${book.floor} · Shelf ${book.shelf} · ${book.available} available</div>
  `;
  preview.style.display = 'flex';
}

function clearBookSelection() {
  selectedBookId = null;
  document.getElementById('selectedPreview').style.display = 'none';
  document.getElementById('bookSearchInput').style.display = 'block';
  document.getElementById('bookSearchInput').value = '';
  showAllBooks();
}

function submitReservation() {
  if (!selectedBookId) { showToast('Please select a book first', 'error'); return; }

  const name  = document.getElementById('studentName').value.trim();
  const sid   = document.getElementById('studentId').value.trim();
  const email = document.getElementById('studentEmail').value.trim();

  // Validate
  let ok = true;
  if (!name)  { document.getElementById('studentName').classList.add('error');  ok=false; }
  if (!sid)   { document.getElementById('studentId').classList.add('error');    ok=false; }
  if (!email) { document.getElementById('studentEmail').classList.add('error'); ok=false; }
  ['studentName','studentId','studentEmail'].forEach(id => {
    document.getElementById(id).addEventListener('input', ()=> document.getElementById(id).classList.remove('error'), {once:true});
  });
  if (!ok) { showToast('Please fill all required fields', 'error'); return; }

  const result = reserveBook(selectedBookId, { name, id: sid, email });
  if (!result.ok) { showToast(result.msg, 'error'); return; }

  const res = result.reservation;
  // Show success modal
  document.getElementById('successTitle').textContent = 'Reservation Confirmed!';
  document.getElementById('successBody').innerHTML = `
    <strong>${res.bookTitle}</strong> has been reserved for <strong>${name}</strong>.<br/>
    Reservation ID: <code style="color:var(--gold)">${res.id}</code>
  `;
  document.getElementById('successLocation').innerHTML = `
    <div class="loc-icon">📍</div>
    <div class="loc-details">
      <h4>Pickup Location</h4>
      <p>Floor ${res.floor} · Shelf <strong>${res.shelf}</strong></p>
      <p style="font-size:0.8rem;color:var(--text2);margin-top:4px">Hold expires: ${formatDate(res.expiry)}</p>
    </div>
  `;
  document.getElementById('successModal').classList.add('open');
  loadReservations();

  // Reset form
  clearBookSelection();
  ['studentName','studentId','studentEmail','studentBranch'].forEach(id => { document.getElementById(id).value = ''; });
}

function closeSuccessModal() {
  document.getElementById('successModal').classList.remove('open');
}

function loadReservations() {
  const db   = getDB();
  const list = db.reservations.filter(r => r.status === 'active').slice(-5).reverse();
  const cont = document.getElementById('myReservations');
  if (!list.length) {
    cont.innerHTML = '<div class="no-res">No reservations yet.</div>';
    return;
  }
  cont.innerHTML = list.map(r => `
    <div class="res-card">
      <div class="res-card-status">${r.status==='active'?'<span class="badge badge-available">Active</span>':'<span class="badge badge-unavailable">Expired</span>'}</div>
      <div class="res-card-title">${r.bookTitle}</div>
      <div class="res-card-sub">by ${r.author}</div>
      <div class="res-card-loc">📍 Floor ${r.floor} · Shelf ${r.shelf}</div>
      <div class="res-card-date">Reserved for: ${r.studentName} (${r.studentId})</div>
      <div class="res-card-date">Expires: ${formatDate(r.expiry)}</div>
    </div>
  `).join('');
}

function toggleMenu() { document.querySelector('.nav-links').classList.toggle('open'); }
