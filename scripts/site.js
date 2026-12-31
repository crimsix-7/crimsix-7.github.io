'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 800px)');
$('#year').textContent = new Date().getFullYear();

const menu = $('#menu');
function showMenu(open) {
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
}
function syncMenu() {
  menu.hidden = !phone.matches;
  showMenu(false);
}
syncMenu();
phone.addEventListener('change', syncMenu);
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false); });
document.addEventListener('focusin', e => { if (!e.target.closest('header')) showMenu(false); });

const study = $('.case');
function openCase() {
  study.open = true;
  study.querySelector('summary').textContent = 'Inside the system';
}
all('a[href="#offshore"]').forEach(a => a.addEventListener('click', openCase));
if (location.hash === '#offshore') openCase();
study.ontoggle = () => {
  study.querySelector('summary').textContent = study.open ? 'Inside the system' : 'Explore the system';
};

const fields = {
  trigger: ['What triggered a scan?', 'I set up automatic scans when the camera model’s confidence in an ice detection crossed a preset threshold. The red beam illustrates that idea.'],
  sensors: ['What came in from the hull?', 'I integrated GPS, IMU, LiDAR, GoPro and other camera feeds into a ROS acquisition system on a Linux Intel NUC.'],
  display: ['What could the operator see?', 'I built a TypeScript dashboard with GPS coordinates, camera feeds, GoPro snapshots and LiDAR views. Operators could also start or stop acquisition.']
};
const note = $('#fieldnote');
const original = note.firstElementChild.cloneNode(true);
const close = $('.dismiss');
let opener;
function openNote(button) {
  opener = button;
  const [heading, body] = fields[button.dataset.note];
  const content = original.cloneNode(true);
  content.querySelector('h3').textContent = heading;
  content.querySelector('p').textContent = body;
  note.firstElementChild.replaceWith(content);
  note.dataset.open = button.dataset.note;
  close.hidden = false;
  if (button.dataset.note !== 'trigger') {
    scene.dataset.point = button.dataset.note;
    const hull = button.dataset.note === 'sensors';
    $('.leader path').setAttribute('d',hull ? 'M126 101V260L300 364' : 'M126 101V121L304 189');
    $('.leader text').textContent = hull ? 'Hull sensors' : 'Operator display';
  } else delete scene.dataset.point;
  all('[data-note]').forEach(b => b.setAttribute('aria-expanded', b.dataset.note === button.dataset.note));
  const bounds = note.getBoundingClientRect();
  if (bounds.bottom > innerHeight || bounds.top < 80) {
    note.scrollIntoView({block:'nearest', behavior:reduced.matches ? 'instant' : 'smooth'});
  }
}
function closeNote() {
  note.firstElementChild.replaceWith(original.cloneNode(true));
  delete note.dataset.open;
  delete scene.dataset.point;
  close.hidden = true;
  all('[data-note]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  opener?.focus();
}
close.onclick = closeNote;
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    menu.focus();
  } else if (!close.hidden) closeNote();
});

$('.filters').hidden = false;
const entries = all('[data-area]');
all('[data-filter]').forEach(button => {
  button.onclick = () => {
    const filter = button.dataset.filter;
    all('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === button));
    entries.forEach(item => {
      item.hidden = filter !== 'all' && !item.dataset.area.split(' ').includes(filter);
    });
    $('#count').textContent = entries.filter(e => !e.hidden).length + ' projects shown';
  };
});
// A skills link should work even if an earlier filter hid its project.
function showProject(hash) {
  const item = entries.find(entry => entry.id && '#' + entry.id === hash);
  if (!item) return;
  if (item.hidden) $('[data-filter="all"]').click();
  item.open = true;
}
all('.skills a').forEach(a => a.addEventListener('click', () => showProject(a.hash)));
window.addEventListener('hashchange', () => showProject(location.hash));
showProject(location.hash);

$('#packet-label').textContent = 'Example packet · Select a byte';
$(".bytes").hidden = false;
const bytes = all('.bytes button');
bytes.forEach((byte, i) => {
  byte.setAttribute('aria-label', 'Byte ' + i + ', ' + byte.textContent + ', ' + byte.dataset.field);
  byte.onclick = () => {
    bytes.forEach(b => b.setAttribute('aria-pressed', b === byte));
    const label = document.createElement('strong');
    label.textContent = byte.dataset.field;
    $('.decoded').replaceChildren(label, ' ' + byte.dataset.info);
  };
});

// The illustration and hit tests share an 800 × 610 coordinate system.
// Compress depth to make a circular sector lie on the illustrated water.
const scene = $('.scene');
const beam = $('#beam');
const origin = {x:300, y:364};
const depth = .58;
const radius = 430;
const halfAngle = 21.85;
const degrees = 180 / Math.PI;
const floes = [
  {x:546,y:502,w:169}, {x:673,y:348,w:122},
  {x:183,y:539,w:101}, {x:77,y:471,w:127}
];
// Each floe has a faceted top, a hatched edge and a contact indicator.
function drawIce(i) {
  const ridge = [
    'M8 44 16 38 15 33 30 24 41 24 55 13 77 16 87 13 103 21 108 32 101 40 92 42 90 47 64 54 55 51 37 57 20 54Z',
    'M8 39 19 32 35 30 49 21 69 18 82 12 106 20 111 29 103 38 92 40 86 47 56 56 48 52 27 57 10 51Z'
  ][i % 2];
  return '<svg viewBox="0 0 120 80" aria-hidden="true" fill="none">' +
    '<path stroke="#818481" stroke-width=".7" d="M5 64l28 4 19-2m-37 6 28-1m-37-11-4-8m79 8 29-10m-12 9 16-7M57 69l32-8"/>' +
    '<g stroke="var(--edge-ice)" stroke-width="1" stroke-linejoin="round">' +
    '<path fill="var(--wall)" d="' + ridge + '" transform="translate(0 9)"/>' +
    '<path fill="var(--wall)" d="M8 39v14l13 9 17 4 19-4 8 3 26-9 11-8 8-10-4-11Z"/>' +
    '<path stroke-width=".8" d="M12 48l1 8 2-6 2 9 2-9 2 11 3-10 3 11 1-7 2 6 3-9 2 12 4-10 1 10 3-11 2 9 2-11 2 9 3-11 4 11 2-11 3 12 3-12 1 14 3-11 2 9 2-11 1 11 4-13 2 9 5-14 2 12 3-13 2 10 3-14 2 11 3-13 2 10 2-11 2 8"/>' +
    '<path fill="var(--top)" d="' + ridge + '"/>' +
    '<path opacity=".55" stroke-width=".7" d="m23 42 13-4 5-6 7-1m7-8 9-2m10 17 7-5 6 1 5-4M45 47l7-3m9-11 3-1M28 49l4-1"/>' +
    '</g><path class="brackets" d="M2 18V4h14m88 0h14v14m0 44v14h-14M16 76H2V62"/></svg>';
}
floes.forEach((f,i) => {
  const b = document.createElement('button');
  b.className = 'ice';
  b.dataset.note = 'trigger';
  b.setAttribute('aria-label','Ice floe ' + (i+1) + ' — how detection worked');
  b.style.cssText = 'left:' + f.x/8 + '%;top:' + f.y/6.1 + '%;width:' + f.w/8 + '%';
  b.innerHTML = drawIce(i);
  scene.append(b);
  f.button = b;
});
const angleOf = (x,y) => Math.atan2((y-origin.y)/depth,x-origin.x)*degrees;
const wrapAngle = d => ((d+540)%360)-180;
let angle = 44;
let target = angle;
let frame = 0;
let last = 0;
let demoStart;
function paint(a) {
  angle = wrapAngle(a);
  beam.setAttribute('transform','rotate(' + angle + ')');
  for (const f of floes) {
    const distance = Math.hypot(f.x-origin.x,(f.y-origin.y)/depth);
    const delta = Math.abs(wrapAngle(angleOf(f.x,f.y)-angle));
    const r = f.w * .38;
    const edge = Math.max(0,delta-halfAngle)/degrees;
    const nearest = Math.min(radius,Math.max(0,distance*Math.cos(edge)));
    const gap = Math.hypot(distance*Math.sin(edge),distance*Math.cos(edge)-nearest);
    f.button.classList.toggle('active',gap <= r);
  }
}
function tick(now) {
  frame = 0;
  if (demoStart != null) {
    const phase = Math.min(1,(now-demoStart)/4500);
    paint(44 + 46 * Math.sin(phase * Math.PI * 2));
    if (phase === 1) {demoStart = null; return;}
  } else {
    const remaining = wrapAngle(target-angle);
    if (Math.abs(remaining) < .12) { paint(target); return; }
    paint(angle + remaining*(1-Math.exp(-Math.min(60,now-last)/62)));
  }
  last = now;
  frame = requestAnimationFrame(tick);
}
function aim(a, snap = false) {
  demoStart = null;
  target = a;
  if (snap || reduced.matches) {
    cancelAnimationFrame(frame);frame = 0;paint(a);
  } else if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
function steer(e) {
  const box = scene.getBoundingClientRect();
  const pointerAngle = angleOf((e.clientX-box.left)*800/box.width,(e.clientY-box.top)*610/box.height);
  // Keep the sweep on the visible water, even while crossing the deck.
  aim(Math.max(-10,Math.min(148,pointerAngle < -100 ? pointerAngle+360 : pointerAngle)));
}
scene.addEventListener('pointermove',steer);
scene.addEventListener('pointerdown',steer);
function instructions() {
  $('#instructions').textContent = matchMedia('(pointer: coarse)').matches ?
    'Tap the ice or a + to explore' : 'Move to scan  /  Select ice or a +';
}
instructions();
$('.note-links').hidden = false;
all('[data-note]').forEach(b => {
  b.hidden = false;
  b.setAttribute('aria-controls','fieldnote');
  b.setAttribute('aria-expanded','false');
  const f = floes.find(ice => ice.button === b);
  const select = () => { if (f) aim(angleOf(f.x,f.y),true); };
  b.onfocus = () => { if (b.matches(':focus-visible')) select(); };
  b.onclick = () => {select(); openNote(b);};
});
paint(angle);
if (!reduced.matches) {
  demoStart = performance.now();
  frame = requestAnimationFrame(tick);
}
reduced.addEventListener('change',() => aim(angle,true));

// Keep the text controls available if an illustration cannot load.
for (const img of all('figure img')) {
  const unavailable = () => {
    img.closest('figure').hidden = true;
    if (img.classList.contains('vessel')) {
      demoStart = null;
      cancelAnimationFrame(frame);
    }
  };
  img.addEventListener('error', unavailable, {once:true});
  if (img.complete && !img.naturalWidth) unavailable();
}
