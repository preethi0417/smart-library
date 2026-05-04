// Home page JS
document.addEventListener('DOMContentLoaded', () => {
  // Animate counters
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString();
      if (current >= target) clearInterval(timer);
    }, 20);
  });

  // Load domain counts
  const stats = getDomainStats();
  const map = { 'dc-math':'mathematics','dc-physics':'physics','dc-chem':'chemistry','dc-cs':'cs','dc-elec':'electronics','dc-mech':'mechanical' };
  Object.entries(map).forEach(([elId, domain]) => {
    const el = document.getElementById(elId);
    if (el && stats[domain]) {
      el.textContent = `${stats[domain].available} / ${stats[domain].total} available`;
    }
  });

  // Update stats bar with real data
  const db = getDB();
  const totalBooks = db.books.reduce((s,b) => s + b.copies, 0);
  const totalAvail = db.books.reduce((s,b) => s + b.available, 0);
  const reserved   = db.reservations.filter(r => r.status === 'active').length;

  document.querySelectorAll('.stat-num').forEach((el, i) => {
    const targets = [totalBooks, reserved, 11, 48];
    el.dataset.target = targets[i] || el.dataset.target;
  });
});

function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('open');
}
