if (!localStorage.getItem("books")) {
  localStorage.setItem("books", JSON.stringify([
    {
      title: "Engineering Mathematics",
      author: "B.S. Grewal",
      domain: "mathematics",
      available: 5
    }
  ]));
}


const STORAGE_KEY = 'smartlib_data';

const DEFAULT_DATA = {
  books: [
    { id:'b001', title:'Higher Engineering Mathematics', author:'B.S. Grewal', domain:'mathematics', isbn:'9788174091955', floor:1, shelf:'A-3', copies:8, available:5, cover:'https://via.placeholder.com/80x110/1a1f2e/c9a84c?text=Math' },
    { id:'b002', title:'Advanced Engineering Mathematics', author:'Erwin Kreyszig', domain:'mathematics', isbn:'9780470458365', floor:1, shelf:'A-4', copies:6, available:6, cover:'' },
    { id:'b003', title:'Calculus and Analytic Geometry', author:'Thomas Finney', domain:'mathematics', isbn:'9780201531749', floor:1, shelf:'A-2', copies:4, available:2, cover:'' },
    { id:'b004', title:'Discrete Mathematics', author:'Kenneth Rosen', domain:'mathematics', isbn:'9780073383095', floor:1, shelf:'A-5', copies:5, available:4, cover:'' },

    { id:'b005', title:'University Physics', author:'Young & Freedman', domain:'physics', isbn:'9780133969290', floor:1, shelf:'B-1', copies:10, available:7, cover:'' },
    { id:'b006', title:'Concepts of Modern Physics', author:'Arthur Beiser', domain:'physics', isbn:'9780070049345', floor:1, shelf:'B-2', copies:5, available:3, cover:'' },
    { id:'b007', title:'Fundamentals of Physics', author:'Halliday & Resnick', domain:'physics', isbn:'9781118230718', floor:1, shelf:'B-3', copies:7, available:7, cover:'' },

    { id:'b008', title:'Physical Chemistry', author:'P.W. Atkins', domain:'chemistry', isbn:'9780199543373', floor:1, shelf:'C-1', copies:6, available:4, cover:'' },
    { id:'b009', title:'Engineering Chemistry', author:'Jain & Jain', domain:'chemistry', isbn:'9788177229554', floor:1, shelf:'C-2', copies:8, available:6, cover:'' },
    { id:'b010', title:'Organic Chemistry', author:'Morrison Boyd', domain:'chemistry', isbn:'9780136436690', floor:1, shelf:'C-3', copies:4, available:1, cover:'' },

    { id:'b011', title:'Introduction to Algorithms', author:'Cormen et al.', domain:'cs', isbn:'9780262033848', floor:2, shelf:'D-1', copies:12, available:9, cover:'' },
    { id:'b012', title:'The C Programming Language', author:'Kernighan & Ritchie', domain:'cs', isbn:'9780131103627', floor:2, shelf:'D-2', copies:10, available:8, cover:'' },
    { id:'b013', title:'Design Patterns', author:'GoF', domain:'cs', isbn:'9780201633610', floor:2, shelf:'D-3', copies:5, available:5, cover:'' },
    { id:'b014', title:'Database System Concepts', author:'Silberschatz', domain:'cs', isbn:'9780073523323', floor:2, shelf:'D-4', copies:8, available:6, cover:'' },
    { id:'b015', title:'Operating System Concepts', author:'Silberschatz', domain:'cs', isbn:'9781118063330', floor:2, shelf:'D-5', copies:9, available:7, cover:'' },
    { id:'b016', title:'Computer Networks', author:'Andrew Tanenbaum', domain:'cs', isbn:'9780132126953', floor:2, shelf:'D-6', copies:7, available:5, cover:'' },

    { id:'b017', title:'Electronic Devices and Circuits', author:'Boylestad', domain:'electronics', isbn:'9780132622264', floor:2, shelf:'E-1', copies:10, available:8, cover:'' },
    { id:'b018', title:'Signals and Systems', author:'Oppenheim & Willsky', domain:'electronics', isbn:'9780138147570', floor:2, shelf:'E-2', copies:6, available:4, cover:'' },
    { id:'b019', title:'Digital Electronics', author:'Morris Mano', domain:'electronics', isbn:'9780131989245', floor:2, shelf:'E-3', copies:8, available:6, cover:'' },
    { id:'b020', title:'Microprocessors & Microcontrollers', author:'A.K. Ray', domain:'electronics', isbn:'9788120332911', floor:2, shelf:'E-4', copies:5, available:3, cover:'' },

    { id:'b021', title:'Engineering Mechanics', author:'R.C. Hibbeler', domain:'mechanical', isbn:'9780133918922', floor:3, shelf:'F-1', copies:8, available:5, cover:'' },
    { id:'b022', title:'Thermodynamics', author:'Cengel & Boles', domain:'mechanical', isbn:'9780073398174', floor:3, shelf:'F-2', copies:6, available:4, cover:'' },
    { id:'b023', title:'Fluid Mechanics', author:'Frank White', domain:'mechanical', isbn:'9780073398273', floor:3, shelf:'F-3', copies:5, available:2, cover:'' },

    { id:'b024', title:'Structural Analysis', author:'R.C. Hibbeler', domain:'civil', isbn:'9780134610672', floor:3, shelf:'G-1', copies:7, available:5, cover:'' },
    { id:'b025', title:'Soil Mechanics', author:'Braja Das', domain:'civil', isbn:'9781305970939', floor:3, shelf:'G-2', copies:5, available:3, cover:'' },

    { id:'b026', title:'Power Systems Analysis', author:'Stevenson', domain:'electrical', isbn:'9780070614529', floor:3, shelf:'H-1', copies:6, available:4, cover:'' },
    { id:'b027', title:'Electrical Machines', author:'A.E. Fitzgerald', domain:'electrical', isbn:'9780073366609', floor:3, shelf:'H-2', copies:8, available:6, cover:'' },

    { id:'b028', title:'Engineering Drawing', author:'N.D. Bhatt', domain:'drawing', isbn:'9789385401589', floor:1, shelf:'I-1', copies:15, available:10, cover:'' },

    { id:'b029', title:'Environmental Engineering', author:'Peavy & Rowe', domain:'environmental', isbn:'9780070491809', floor:3, shelf:'J-1', copies:4, available:4, cover:'' },

    { id:'b030', title:'Engineering Economics', author:'R. Panneerselvam', domain:'management', isbn:'9788120346550', floor:3, shelf:'K-1', copies:5, available:3, cover:'' },
  ],

  reservations: [],
  domains: [
    { id:'mathematics',   label:'Mathematics',    icon:'∑', floor:1 },
    { id:'physics',       label:'Physics',         icon:'⚛', floor:1 },
    { id:'chemistry',     label:'Chemistry',       icon:'⚗', floor:1 },
    { id:'cs',            label:'Computer Science',icon:'💻', floor:2 },
    { id:'electronics',   label:'Electronics',     icon:'⚡', floor:2 },
    { id:'electrical',    label:'Electrical Engg', icon:'🔌', floor:3 },
    { id:'mechanical',    label:'Mechanical Engg', icon:'⚙', floor:3 },
    { id:'civil',         label:'Civil Engg',      icon:'🏗', floor:3 },
    { id:'drawing',       label:'Engineering Drawing', icon:'✏', floor:1 },
    { id:'environmental', label:'Environmental Engg', icon:'🌿', floor:3 },
    { id:'management',    label:'Management',      icon:'📈', floor:3 },
  ]
};

// ── DB helpers ──────────────────────────────────
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e){}
  return JSON.parse(JSON.stringify(DEFAULT_DATA)); // deep clone
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getDB() {
  return loadData();
}

function resetDB() {
  localStorage.removeItem(STORAGE_KEY);
}

// ── Book helpers ─────────────────────────────────
function searchBooks(query) {
  const db = getDB();
  const q  = query.toLowerCase().trim();
  if (!q) return db.books;
  return db.books.filter(b =>
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    b.domain.toLowerCase().includes(q) ||
    b.isbn.includes(q) ||
    b.shelf.toLowerCase().includes(q)
  );
}

function getBooksByDomain(domain) {
  const db = getDB();
  if (!domain || domain === 'all') return db.books;
  return db.books.filter(b => b.domain === domain);
}

function getDomainStats() {
  const db = getDB();
  const stats = {};
  db.domains.forEach(d => {
    const books = db.books.filter(b => b.domain === d.id);
    stats[d.id] = {
      label:     d.label,
      icon:      d.icon,
      floor:     d.floor,
      total:     books.reduce((s,b) => s + b.copies, 0),
      available: books.reduce((s,b) => s + b.available, 0),
      books:     books.length
    };
  });
  return stats;
}

function reserveBook(bookId, studentData) {
  const db = getDB();
  const book = db.books.find(b => b.id === bookId);
  if (!book || book.available < 1) return { ok: false, msg: 'Book not available' };

  book.available -= 1;
  const res = {
    id:       'r' + Date.now(),
    bookId,
    bookTitle: book.title,
    author:   book.author,
    shelf:    book.shelf,
    floor:    book.floor,
    studentName: studentData.name,
    studentId:   studentData.id,
    studentEmail:studentData.email,
    date:     new Date().toISOString(),
    expiry:   new Date(Date.now() + 24*60*60*1000).toISOString(),
    status:   'active'
  };
  db.reservations.push(res);
  saveData(db);
  return { ok: true, reservation: res };
}

function addBook(bookData) {
  const db = getDB();
  bookData.id = 'b' + Date.now();
  bookData.copies    = parseInt(bookData.copies) || 1;
  bookData.available = bookData.copies;
  db.books.push(bookData);
  saveData(db);
  return bookData;
}

function updateBookCount(bookId, delta) {
  const db = getDB();
  const book = db.books.find(b => b.id === bookId);
  if (!book) return false;
  book.copies    = Math.max(0, book.copies + delta);
  book.available = Math.max(0, Math.min(book.available + delta, book.copies));
  saveData(db);
  return true;
}

function deleteBook(bookId) {
  const db = getDB();
  db.books = db.books.filter(b => b.id !== bookId);
  saveData(db);
}

// ── Utility ─────────────────────────────────────
function showToast(msg, type='success') {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${type==='success'?'✓':'✕'}</span> ${msg}`;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(()=>t.remove(),350); }, 3200);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

function availabilityBadge(book) {
  if (book.available === 0) return '<span class="badge badge-unavailable">Unavailable</span>';
  if (book.available <= 2)  return `<span class="badge badge-reserved">${book.available} left</span>`;
  return `<span class="badge badge-available">${book.available} available</span>`;
}

// ── Auth Navbar Handler ─────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  try {
    const sessionStr = localStorage.getItem('smartlib_session');
    if (sessionStr) {
      const session = JSON.parse(sessionStr);
      if (session) {
        const adminLink = document.querySelector('.nav-admin');
        const loginLink = document.querySelector('.nav-login');
        if (adminLink) adminLink.parentElement.remove();
        
        if (loginLink) {
          const li = loginLink.parentElement;
          if (session.studentId) {
            const initials = session.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();
            const firstName = session.name.split(' ')[0];
            li.innerHTML = `
              <a href="student-account.html" class="nav-profile">
                <div class="nav-avatar">${initials}</div>
                <div class="nav-profile-text">
                  <span class="np-name">${firstName}</span>
                  <span class="np-id">${session.studentId}</span>
                </div>
              </a>
            `;
          } else if (session.role === 'admin') {
            li.innerHTML = `
              <a href="admin.html" class="nav-profile" style="background: rgba(201,168,76,0.1); border-color: var(--gold);">
                <div class="nav-avatar" style="background: var(--gold); color: #fff;">A</div>
                <div class="nav-profile-text">
                  <span class="np-name">Admin</span>
                  <span class="np-id">Dashboard</span>
                </div>
              </a>
            `;
          }
        }
      }
    }
  } catch(e) {}
});