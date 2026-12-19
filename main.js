document.getElementById('year').textContent = new Date().getFullYear();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Animated "satellite pixel" background in the hero
(() => {
  const c = document.getElementById('pixels'), x = c.getContext('2d');
  const colors = ['#2dd4bf', '#60a5fa', '#f59e0b', '#22c55e', '#1e3a8a'];
  let w, h, cells = [], S = 22;
  function resize() {
    w = c.width = c.offsetWidth; h = c.height = c.offsetHeight;
    cells = [];
    for (let i = 0; i < w / S; i++) for (let j = 0; j < h / S; j++)
      cells.push({ i, j, a: Math.random() * .5, t: Math.random() * .5, c: colors[(Math.random() * colors.length) | 0] });
  }
  let scan = 0;
  function draw() {
    x.clearRect(0, 0, w, h);
    for (const p of cells) {
      if (Math.random() < .004) { p.t = Math.random() * .6; p.c = colors[(Math.random() * colors.length) | 0]; }
      p.a += (p.t - p.a) * .03;
      const near = Math.abs(p.i * S - scan) < 40 ? .35 : 0;
      x.globalAlpha = Math.min(1, p.a * .5 + near);
      x.fillStyle = p.c;
      x.fillRect(p.i * S + 1, p.j * S + 1, S - 2, S - 2);
    }
    // satellite scan line
    x.globalAlpha = .6; x.fillStyle = '#2dd4bf'; x.fillRect(scan, 0, 2, h);
    scan = (scan + 1.5) % w;
    if (!reduce) requestAnimationFrame(draw);
  }
  addEventListener('resize', resize); resize(); draw();
})();

// Count-up stats
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target; io.unobserve(el);
  if (el.dataset.count) {
    const n = +el.dataset.count; let k = 0;
    const step = () => { el.textContent = ++k; if (k < n) setTimeout(step, 80); };
    reduce ? (el.textContent = n) : step();
  } else el.classList.add('in');
}), { threshold: .15 });
document.querySelectorAll('[data-count], .reveal').forEach(el => io.observe(el));

// Project filters
document.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === b));
  const f = b.dataset.f;
  document.querySelectorAll('.proj').forEach(p =>
    p.classList.toggle('hide', f !== 'all' && !p.dataset.tags.split(' ').includes(f)));
}));

// Close mobile menu on link click
document.querySelectorAll('.nav nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('open')));

// Interactive map
(() => {
  if (!window.L) return;
  const map = L.map('leaflet', { scrollWheelZoom: false, worldCopyJump: true }).setView([30, 40], 2);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO', maxZoom: 18
  }).addTo(map);
  const places = [
    [23.16, 92.94, 'Mizoram, India', 'Forest fire susceptibility &amp; burn severity mapping'],
    [24.80, 93.94, 'Imphal Valley, India', 'SAR + optical land cover &amp; air quality'],
    [31.71, 76.93, 'IIT Mandi, India', 'PhD research in geospatial data science'],
    [38.65, -27.22, 'Azores, Portugal', 'Seagrass mapping, vineyard monitoring, ocean internal waves'],
    [35.68, 139.69, 'Tokyo, Japan', 'Geospatial foundation models at IBM Research'],
    [49.0, 31.4, 'Ukraine', 'Land surface temperature &amp; air quality analysis']
  ];
  const icon = L.divIcon({ className: '', html: '<div style="width:14px;height:14px;border-radius:50%;background:#2dd4bf;box-shadow:0 0 0 6px rgba(45,212,191,.25)"></div>', iconSize: [14, 14] });
  places.forEach(([la, lo, t, d]) => L.marker([la, lo], { icon }).addTo(map).bindPopup(`<b>${t}</b><br>${d}`));
})();

// Contact form → opens the visitor's email app
function sendMail(e) {
  e.preventDefault();
  const f = e.target;
  const body = `Name: ${f.name.value}\nOrganisation: ${f.org.value}\nTopic: ${f.topic.value}\n\n${f.msg.value}`;
  location.href = `mailto:geopixxel@gmail.com?subject=${encodeURIComponent('Enquiry: ' + f.topic.value)}&body=${encodeURIComponent(body)}`;
  return false;
}
