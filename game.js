const c = document.getElementById('c');
const x = c.getContext('2d');
let W = (c.width = innerWidth);
let H = (c.height = innerHeight);

addEventListener('resize', () => {
  W = c.width = innerWidth;
  H = c.height = innerHeight;
});

let ac = null;
let muted = false;
let paused = false;

function snd(t) {
  if (muted) return;
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const n = ac.currentTime;
    let tones = new Array(150, 65);
    if (t === 1) tones = new Array(1150, 1600);
    else if (t === 2) tones = new Array(800, 1100, 1450, 1800);
    else if (t === 4) tones = new Array(900, 400);

    tones.forEach((f, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = t === 3 ? 'sawtooth' : t === 4 ? 'square' : 'sine';
      o.frequency.setValueAtTime(f, n + i * 0.05);
      g.gain.setValueAtTime(0.12, n + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, n + i * 0.05 + 0.14);
      o.connect(g);
      g.connect(ac.destination);
      o.start(n + i * 0.05);
      o.stop(n + i * 0.05 + 0.14);
    });
  } catch (e) {}
}

const S = 1800;
const p = {
  x: 0, y: 0, s: 280, m: 70, mn: 0, bnk: 0, vc: 0, lv: 1,
  d: 1, w: 0, veh: 0, x2: 0, rad: 0, shd: 0, gun: 0, jet: 0, jt: 0, gc: 0
};

let sc = 100, mc = 150, lt = 0, st = 0;

function on(id, t) {
  const b = document.getElementById(id);
  if (!b) return;
  b.textContent = t;
  b.className = 'on';
}

function save() {
  try {
    localStorage.setItem('th_v2', JSON.stringify({
      nm: document.getElementById('nm').value,
      s: p.s, m: p.m, mn: p.mn, bnk: p.bnk, vc: p.vc,
      veh: p.veh, x2: p.x2, rad: p.rad, gun: p.gun, jet: p.jet, sc, mc
    }));
  } catch (e) {}
}

function load() {
  try {
    const raw = localStorage.getItem('th_v2');
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.nm) document.getElementById('nm').value = d.nm;
    Object.assign(p, {
      s: d.s || 280, m: d.m || 70, mn: d.mn || 0, bnk: d.bnk || 0, vc: d.vc || 0,
      veh: d.veh || 0, x2: d.x2 || 0, rad: d.rad || 0, gun: d.gun || 0, jet: d.jet || 0
    });
    sc = d.sc || 100;
    mc = d.mc || 150;
    document.getElementById('us').textContent = `سرعة($${sc})`;
    document.getElementById('um').textContent = `مغناطيس($${mc})`;
    if (p.x2) on('b2x', 'ذهب 2x ✓');
    if (p.rad) on('rad', 'رادار ✓');
    if (p.gun) on('gun', 'مدفع ✓');
    if (p.jet) on('jet', 'نفاثات ✓');
    if (p.veh >= 1) on('car', 'عربة ✓');
    if (p.veh >= 2) on('trk', 'شاحنة ذهبية ✓');
  } catch (e) {}
}
const cn = Array.from({ length: 75 }, () => ({
  x: (Math.random() - 0.5) * S * 1.85,
  y: (Math.random() - 0.5) * S * 1.85,
  v: Math.random() > 0.75 ? 30 : 10
}));

const ch = Array.from({ length: 10 }, () => ({
  x: (Math.random() - 0.5) * S * 1.7,
  y: (Math.random() - 0.5) * S * 1.7,
  pr: 0
}));

const mt = Array.from({ length: 18 }, () => {
  const a = Math.random() * Math.PI * 2;
  return {
    x: (Math.random() - 0.5) * S * 1.6,
    y: (Math.random() - 0.5) * S * 1.6,
    vx: Math.cos(a) * 220,
    vy: Math.sin(a) * 220,
    r: 22,
    tl: new Array()
  };
});

const ls = new Array();
const names = new Array('فارس الذهب', 'صائد النجوم', 'ملك الكنوز', 'البرق', 'قاهر النيازك', 'أسد الصحراء', 'صقر الليل', 'النينجا', 'ذئب الفضاء', 'نجم الشمال');
const cols = new Array('#e63946', '#8338ec', '#ff9f1c', '#2ec4b6', '#ff006e', '#3a86ff', '#fb5607', '#06d6a0', '#e0aaff', '#ffbe0b');
const bt = names.map((n, i) => ({
  n, x: (Math.random() - 0.5) * S * 1.5, y: (Math.random() - 0.5) * S * 1.5,
  mn: 50 + i * 25, d: 1, w: 0, c: cols.at(i), veh: i % 3, tg: i
}));

document.getElementById('wdr').onclick = () => {
  const md = document.getElementById('md');
  const mtBox = document.getElementById('mt');
  if (p.mn > 0) {
    const amt = p.mn;
    p.bnk += amt;
    p.mn = 0;
    snd(2); hud(); lb(); save();
    mtBox.innerHTML = `تم تحويل <b style="color:#00ff88">$${amt}</b> إلى خزنتك!<br>إجمالي المسحوب: <b style="color:#ffd700">$${p.bnk}</b>`;
  } else {
    mtBox.textContent = 'رصيدك الحالي $0 — اجمع الأموال أولاً!';
  }
  md.style.display = 'flex';
};

document.getElementById('cls').onclick = () => { document.getElementById('md').style.display = 'none'; };

const pm = document.getElementById('pm');
document.getElementById('mbtn').onclick = () => { paused = true; pm.style.display = 'flex'; };
document.getElementById('pcls').onclick = () => { paused = false; pm.style.display = 'none'; };
document.getElementById('pau').onclick = () => {
  paused = !paused;
  document.getElementById('pau').textContent = paused ? '▶️ استئناف اللعب' : '⏸️ إيقاف التشغيل';
};
document.getElementById('mut').onclick = () => {
  muted = !muted;
  document.getElementById('mut').textContent = muted ? '🔇 الصوت: مكتوم' : '🔊 الصوت: يعمل';
};
document.getElementById('rty').onclick = () => { localStorage.removeItem('th_v2'); location.reload(); };
document.getElementById('ext').onclick = () => {
  save();
  document.body.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;background:#0b111e;color:#ffd700;text-align:center;gap:12px"><h2>تم الخروج من اللعبة وحفظ تقدمك</h2><p style="color:#00f5d4">المصمم: محمد سامح</p><button onclick="location.reload()" style="padding:10px 20px;font-size:14px">العودة للعبة</button></div>';
};

function buy(id, cost, fn) {
  const b = document.getElementById(id);
  b.onclick = () => {
    if (p.mn >= cost && !b.classList.contains('on')) {
      p.mn -= cost; fn(b); snd(2); hud(); save();
    }
  };
}

document.getElementById('us').onclick = () => {
  if (p.mn >= sc) { p.mn -= sc; p.s += 40; sc = Math.round(sc * 1.5); document.getElementById('us').textContent = `سرعة($${sc})`; snd(2); hud(); save(); }
};
document.getElementById('um').onclick = () => {
  if (p.mn >= mc) { p.mn -= mc; p.m += 45; mc = Math.round(mc * 1.5); document.getElementById('um').textContent = `مغناطيس($${mc})`; snd(2); hud(); save(); }
};

buy('b2x', 300, () => { p.x2 = 1; on('b2x', 'ذهب 2x ✓'); });
buy('rad', 250, () => { p.rad = 1; on('rad', 'رادار ✓'); });
buy('shd', 350, () => { p.shd = 12; on('shd', 'درع نشط 🛡️'); });
buy('gun', 450, () => { p.gun = 1; on('gun', 'مدفع ✓'); });
buy('jet', 500, () => { p.jet = 1; on('jet', 'نفاثات ✓'); });
buy('car', 400, () => { if (p.veh < 1) { p.veh = 1; p.s += 100; p.m += 35; } on('car', 'عربة ✓'); });
buy('trk', 900, () => { p.veh = 2; p.s += 160; p.m += 60; on('trk', 'شاحنة ذهبية ✓'); });

function hud() {
  const tot = p.mn + p.bnk;
  p.lv = Math.min(100, 1 + Math.floor((tot + p.vc * 100) / 220));
  document.getElementById('lv').textContent = p.lv + '/100';
  document.getElementById('mn').textContent = '$' + p.mn;
  document.getElementById('bnk').textContent = '$' + p.bnk;
}

function lb() {
  const nm = document.getElementById('nm').value || 'البطل';
  const all = new Array({ n: nm, mn: p.mn + p.bnk, me: 1 }, ...bt.map(b => ({ n: b.n, mn: b.mn, me: 0 }))).sort((a, b) => b.mn - a.mn);
  document.getElementById('ls').innerHTML = all.map((o, i) => `<div class="r ${o.me ? 'me' : ''}"><span>${i + 1}. ${o.n}</span><span>$${o.mn}</span></div>`).join('');
}

const k = { KeyW: 0, KeyS: 0, KeyA: 0, KeyD: 0 };
addEventListener('keydown', e => {
  if (document.activeElement.tagName !== 'INPUT') {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') k.KeyW = 1;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') k.KeyS = 1;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') k.KeyA = 1;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') k.KeyD = 1;
    if (e.code === 'Space' && p.jet && p.jt <= 0) { p.jt = 0.35; snd(4); }
  }
});
addEventListener('keyup', e => {
  if (e.code === 'KeyW' || e.code === 'ArrowUp') k.KeyW = 0;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') k.KeyS = 0;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') k.KeyA = 0;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') k.KeyD = 0;
});

document.querySelectorAll('.dp button').forEach(b => {
  const key = b.getAttribute('data-k');
  b.onpointerdown = () => { k[key] = 1; };
  b.onpointerup = () => { k[key] = 0; };
  b.onpointerleave = () => { k[key] = 0; };
});
document.getElementById('jb').onpointerdown = () => { if (p.jet && p.jt <= 0) { p.jt = 0.35; snd(4); } };
function dMan(h, nm, cl) {
  x.save(); x.translate(h.x, h.y);
  const s = h.veh ? 0 : Math.sin(h.w * 12) * 5;
  const oy = h.veh ? -7 : 0;

  if (!h.veh) {
    x.strokeStyle = '#1e293b'; x.lineWidth = 6;
    x.beginPath(); x.moveTo(-6, 10); x.lineTo(-7, 23 + s); x.moveTo(6, 10); x.lineTo(7, 23 - s); x.stroke();
  }

  x.fillStyle = cl; x.fillRect(-11, -10 + oy, 22, 20);
  x.fillStyle = '#ffd1a9'; x.beginPath(); x.arc(0, -21 + oy, 11, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#2b1b12'; x.beginPath(); x.arc(0, -24 + oy, 11, Math.PI, 0); x.fill();

  if (h === p && p.jet) {
    x.fillStyle = '#0096c7'; x.fillRect(-15, -8 + oy, 5, 16); x.fillRect(10, -8 + oy, 5, 16);
    if (p.jt > 0) {
      x.fillStyle = '#ff9e00'; x.beginPath();
      x.arc(-12, 12 + oy, 6, 0, Math.PI * 2); x.arc(12, 12 + oy, 6, 0, Math.PI * 2); x.fill();
    }
  }

  if (h.veh === 1) {
    x.fillStyle = '#d90429'; x.fillRect(-30, 2, 60, 18);
    x.fillStyle = '#ef233c'; x.fillRect(-20, -6, 40, 10);
    new Array(-18, 18).forEach(w => {
      x.fillStyle = '#111'; x.beginPath(); x.arc(w, 21, 9, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#aaa'; x.beginPath(); x.arc(w, 21, 3.5, 0, Math.PI * 2); x.fill();
    });
  } else if (h.veh === 2) {
    x.fillStyle = '#ffb703'; x.strokeStyle = '#b5838d'; x.lineWidth = 2;
    x.fillRect(-38, -2, 76, 22); x.strokeRect(-38, -2, 76, 22);
    x.fillStyle = '#ffd166'; x.fillRect(-34, -12, 44, 12);
    new Array(-24, 0, 24).forEach(w => {
      x.fillStyle = '#111'; x.beginPath(); x.arc(w, 22, 10, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ffd700'; x.beginPath(); x.arc(w, 22, 4, 0, Math.PI * 2); x.fill();
    });
  }

  if (h === p && p.shd > 0) {
    x.strokeStyle = '#00f5d4'; x.lineWidth = 3;
    x.beginPath(); x.arc(0, -5, 44, 0, Math.PI * 2); x.stroke();
  }

  const l = nm || 'البطل';
  x.font = 'bold 12px Tahoma';
  const tw = x.measureText(l).width + 14;
  x.fillStyle = 'rgba(10,18,40,.9)'; x.strokeStyle = '#ffd700';
  x.fillRect(-tw / 2, -58 + oy, tw, 18); x.strokeRect(-tw / 2, -58 + oy, tw, 18);
  x.fillStyle = '#ffd700'; x.textAlign = 'center'; x.fillText(l, 0, -45 + oy);
  x.restore();
}

load(); hud(); lb();
let last = performance.now();

function loop(nw) {
  requestAnimationFrame(loop);
  const d = Math.min((nw - last) / 1000, 0.05);
  last = nw;
  if (paused) return;

  lt += d; st += d;
  if (lt > 0.4) { lt = 0; lb(); }
  if (st > 3) { st = 0; save(); }
  if (p.jt > 0) p.jt -= d;
  if (p.shd > 0) {
    p.shd -= d;
    if (p.shd <= 0) {
      const b = document.getElementById('shd');
      b.textContent = 'درع($350)'; b.className = 'blue';
    }
  }

  let mx = 0, my = 0;
  if (k.KeyW) my--;
  if (k.KeyS) my++;
  if (k.KeyA) mx--;
  if (k.KeyD) mx++;

  if (mx || my) {
    const l = Math.hypot(mx, my);
    const sp = p.jt > 0 ? p.s * 2.3 : p.s;
    p.x += (mx / l) * sp * d; p.y += (my / l) * sp * d;
    if (mx) p.d = Math.sign(mx);
    p.w += d;
  }
  p.x = Math.max(-S, Math.min(S, p.x));
  p.y = Math.max(-S, Math.min(S, p.y));

  if (p.gun) {
    p.gc -= d;
    if (p.gc <= 0) {
      const near = mt.find(m => Math.hypot(m.x - p.x, m.y - p.y) < 360);
      if (near) {
        p.gc = 0.55;
        const a = Math.atan2(near.y - p.y, near.x - p.x);
        ls.push({ x: p.x, y: p.y, vx: Math.cos(a) * 650, vy: Math.sin(a) * 650, l: 0.6 });
        snd(4);
      }
    }
  }

  for (let i = ls.length - 1; i >= 0; i--) {
    const b = ls.at(i);
    b.x += b.vx * d; b.y += b.vy * d; b.l -= d;
    mt.forEach(m => {
      if (Math.hypot(b.x - m.x, b.y - m.y) < m.r + 8) {
        m.x = (Math.random() - 0.5) * S * 1.5;
        m.y = (Math.random() - 0.5) * S * 1.5;
        m.tl = new Array();
        p.mn += 25 * (p.x2 ? 2 : 1);
        hud(); b.l = 0;
      }
    });
    if (b.l <= 0) ls.splice(i, 1);
  }

  cn.forEach(m => {
    const ds = Math.hypot(p.x - m.x, p.y - m.y);
    if (ds < p.m && ds > 0) { m.x += ((p.x - m.x) / ds) * 420 * d; m.y += ((p.y - m.y) / ds) * 420 * d; }
    if (ds < 32) {
      p.mn += (m.v + p.lv) * (p.x2 ? 2 : 1); snd(1);
      m.x = (Math.random() - 0.5) * S * 1.85; m.y = (Math.random() - 0.5) * S * 1.85; hud();
    }
  });

  ch.forEach(v => {
    if (Math.hypot(p.x - v.x, p.y - v.y) < 80) {
      v.pr += d * (p.veh === 2 ? 2 : 1);
      if (v.pr >= 2) {
        p.vc++; p.mn += (150 + p.lv * 20) * (p.x2 ? 2 : 1); snd(2);
        v.x = (Math.random() - 0.5) * S * 1.7; v.y = (Math.random() - 0.5) * S * 1.7; v.pr = 0; hud();
      }
    } else v.pr = Math.max(0, v.pr - d);
  });

  bt.forEach(b => {
    const tc = cn.at(b.tg % cn.length), dx = tc.x - b.x, dy = tc.y - b.y, ds = Math.hypot(dx, dy);
    if (ds > 10) {
      const spd = b.veh === 2 ? 310 : b.veh === 1 ? 260 : 200;
      b.x += (dx / ds) * spd * d; b.y += (dy / ds) * spd * d; b.w += d;
    }
    if (ds < 28) {
      b.mn += tc.v + Math.floor(p.lv * 0.5);
      tc.x = (Math.random() - 0.5) * S * 1.85; tc.y = (Math.random() - 0.5) * S * 1.85;
      b.tg = Math.floor(Math.random() * cn.length);
    }
  });

  const ml = 1 + (p.lv - 1) * 0.02;
  mt.forEach(m => {
    m.x += m.vx * ml * d; m.y += m.vy * ml * d;
    m.tl.push({ x: m.x, y: m.y }); if (m.tl.length > 10) m.tl.shift();
    if (Math.abs(m.x) > S) m.vx *= -1; if (Math.abs(m.y) > S) m.vy *= -1;
    if (Math.hypot(p.x - m.x, p.y - m.y) < m.r + 18 && p.jt <= 0) {
      if (p.shd <= 0) { p.mn = Math.max(0, p.mn - (p.veh === 2 ? 6 : p.veh === 1 ? 12 : 25)); snd(3); hud(); }
      const a = Math.atan2(p.y - m.y, p.x - m.x);
      p.x += Math.cos(a) * 65; p.y += Math.sin(a) * 65;
    }
  });

  x.fillStyle = '#0b111e'; x.fillRect(0, 0, W, H);
  x.save(); x.translate(W / 2 - p.x, H / 2 - p.y);
  x.strokeStyle = 'rgba(255,215,0,.07)';
  for (let i = -S; i <= S; i += 120) {
    x.beginPath(); x.moveTo(i, -S); x.lineTo(i, S); x.stroke();
    x.beginPath(); x.moveTo(-S, i); x.lineTo(S, i); x.stroke();
  }
  x.strokeStyle = '#ffd700'; x.lineWidth = 6; x.strokeRect(-S, -S, S * 2, S * 2);

  ch.forEach(v => {
    x.save(); x.translate(v.x, v.y);
    x.fillStyle = '#5c2c0d'; x.strokeStyle = '#ffd700'; x.lineWidth = 3;
    x.fillRect(-24, -14, 48, 32); x.strokeRect(-24, -14, 48, 32);
    x.fillStyle = '#7f3f14'; x.beginPath(); x.arc(0, -14, 24, Math.PI, 0); x.fill(); x.stroke();
    x.fillStyle = '#ffd700'; x.fillRect(-6, -6, 12, 14);
    if (v.pr > 0) { x.fillStyle = '#00ff88'; x.fillRect(-26, -46, 52 * (v.pr / 2), 7); }
    x.restore();
  });

  cn.forEach(m => { x.fillStyle = m.v > 10 ? '#00ff88' : '#ffd700'; x.beginPath(); x.arc(m.x, m.y, 10, 0, Math.PI * 2); x.fill(); });
  mt.forEach(m => {
    m.tl.forEach((pt, i) => { x.fillStyle = `rgba(255,100,0,${i / 20})`; x.beginPath(); x.arc(pt.x, pt.y, m.r * (i / 10), 0, Math.PI * 2); x.fill(); });
    x.fillStyle = '#4a1c11'; x.strokeStyle = '#ff4500'; x.lineWidth = 3; x.beginPath(); x.arc(m.x, m.y, m.r, 0, Math.PI * 2); x.fill(); x.stroke();
  });
  ls.forEach(b => { x.strokeStyle = '#00f5d4'; x.lineWidth = 4; x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03); x.stroke(); });

  bt.forEach(b => dMan(b, b.n, b.c));
  dMan(p, document.getElementById('nm').value, '#00b4d8');

  if (p.rad && ch.length) {
    let best = ch.at(0);
    ch.forEach(v => { if (Math.hypot(v.x - p.x, v.y - p.y) < Math.hypot(best.x - p.x, best.y - p.y)) best = v; });
    const ra = Math.atan2(best.y - p.y, best.x - p.x);
    x.save(); x.translate(p.x + Math.cos(ra) * 55, p.y + Math.sin(ra) * 55); x.rotate(ra);
    x.fillStyle = '#00ff88'; x.beginPath(); x.moveTo(10, 0); x.lineTo(-6, -6); x.lineTo(-6, 6); x.fill(); x.restore();
  }
  x.restore();
}

requestAnimationFrame(loop);
