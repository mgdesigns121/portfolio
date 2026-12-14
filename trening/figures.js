// Ilustracje ćwiczeń: postać z boku, animowana między pozycją A (start) i B (koniec).
// Kąty w stopniach: 0 = w prawo (przód), 90 = w dół, -90 = w górę, 180 = w tył.
const G = 146; // poziom podłogi
const SEAT = (x, y, w = 40) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="7" rx="3" class="eq"/><line x1="${x}" y1="${y + 7}" x2="${x}" y2="${G}" class="eqL"/>`;
const BENCH = (x1, x2, y) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="8" rx="3" class="eq"/><line x1="${x1 + 6}" y1="${y + 8}" x2="${x1 + 6}" y2="${G}" class="eqL"/><line x1="${x2 - 6}" y1="${y + 8}" x2="${x2 - 6}" y2="${G}" class="eqL"/>`;

const FIG = {
  smith_squat: { A: { t: -88, th: 92, sh: 92, ua: 140, fa: -30 }, B: { t: -58, th: 8, sh: 108, ua: 170, fa: 0 },
    props: [{ t: 'raw', s: '<line x1="58" y1="14" x2="58" y2="146" class="eqL"/><line x1="138" y1="14" x2="138" y2="146" class="eqL"/>' }, { t: 'plate', at: 'sh', dx: -9, dy: -1, r: 12 }] },
  deadlift: { A: { t: -30, th: 30, sh: 100, ua: 90, fa: 90 }, B: { t: -90, th: 90, sh: 90, ua: 92, fa: 90 }, props: [{ t: 'plate', at: 'ha', r: 16 }] },
  reverse_lunge: { A: { t: -90, th: 90, sh: 90, ua: 92, fa: 90, th2: 92, sh2: 90 }, B: { t: -80, th: 10, sh: 95, ua: 92, fa: 90, th2: 115, sh2: 175, f2: 70 },
    props: [{ t: 'db', at: 'ha' }] },
  leg_press: { anchor: 'none', A: { hip: [70, 118], t: -155, th: -55, sh: 15, f: -130, ua: 80, fa: 10 }, B: { hip: [70, 118], t: -155, th: -40, sh: -40, f: -130, ua: 80, fa: 10 },
    props: [{ t: 'raw', s: '<line x1="78" y1="128" x2="20" y2="101" class="eqB"/><line x1="60" y1="122" x2="60" y2="146" class="eqL"/>' }, { t: 'plat', at: 'an', ang: 50, len: 56, dx: 3, dy: 3 }] },
  hip_thrust: { anchor: 'none', A: { hip: [85, 128], t: -158, th: -35, sh: 88, ua: 20, fa: -5 }, B: { hip: [84, 110], t: -171, th: -5, sh: 90, ua: 15, fa: -10 },
    props: [{ t: 'raw', s: BENCH(10, 52, 113) }, { t: 'plate', at: 'hip', dy: -12 }] },
  machine_press: { anchor: 'none', A: { hip: [70, 112], t: -95, th: 0, sh: 90, ua: 150, fa: -15 }, B: { hip: [70, 112], t: -95, th: 0, sh: 90, ua: 0, fa: 0 },
    props: [{ t: 'raw', s: SEAT(66, 113, 34) + '<rect x="50" y="48" width="8" height="64" rx="3" class="eq"/>' }, { t: 'cable', from: [172, 108], at: 'ha', w: 6 }, { t: 'handle', at: 'ha' }] },
  db_row: { anchor: 'none', A: { hip: [60, 85], t: -8, th: 90, sh: 180, f: 90, th2: 50, sh2: 95, ua: 90, fa: 90, ua2: 115, fa2: 75 }, B: { hip: [60, 85], t: -8, th: 90, sh: 180, f: 90, th2: 50, sh2: 95, ua: -165, fa: 100, ua2: 115, fa2: 75 },
    props: [{ t: 'raw', s: BENCH(15, 115, 121) }, { t: 'db', at: 'ha' }] },
  shoulder_press: { anchor: 'none', A: { hip: [80, 112], t: -92, th: 0, sh: 90, ua: 160, fa: -80 }, B: { hip: [80, 112], t: -92, th: 0, sh: 90, ua: -95, fa: -90 },
    props: [{ t: 'raw', s: SEAT(76, 113, 34) + '<rect x="62" y="44" width="8" height="68" rx="3" class="eq"/>' }, { t: 'handle', at: 'ha' }] },
  lat_pulldown: { anchor: 'none', A: { hip: [80, 112], t: -100, th: 0, sh: 90, ua: -78, fa: -80 }, B: { hip: [80, 112], t: -100, th: 0, sh: 90, ua: 120, fa: -55 },
    props: [{ t: 'raw', s: SEAT(76, 113, 34) + '<circle cx="113" cy="100" r="6" class="eq"/>' }, { t: 'cable', from: [100, 4], at: 'ha' }, { t: 'bar', at: 'ha' }] },
  plank: { anchor: 'none', A: { hip: [80, 123], t: -6, th: 164, sh: 164, f: 90, ua: 90, fa: 0 }, B: { hip: [80, 121], t: -8, th: 166, sh: 162, f: 90, ua: 90, fa: 0 }, props: [] },
  hyperext: { anchor: 'none', A: { hip: [95, 95], t: 70, th: 135, sh: 135, f: 45, ua: 210, fa: 60 }, B: { hip: [95, 95], t: -45, th: 135, sh: 135, f: 45, ua: 95, fa: -55 },
    props: [{ t: 'raw', s: '<line x1="104" y1="96" x2="48" y2="152" class="eqB"/><circle cx="104" cy="98" r="7" class="eq"/><circle cx="40" cy="146" r="6" class="eq"/><line x1="80" y1="130" x2="80" y2="146" class="eqL"/>' }] },
  goblet_squat: { A: { t: -90, th: 90, sh: 90, ua: 80, fa: -55 }, B: { t: -68, th: 5, sh: 110, ua: 102, fa: -33 }, props: [{ t: 'db', at: 'ha', ang: 90 }] },
  db_deadlift: { A: { t: -90, th: 90, sh: 90, ua: 92, fa: 90 }, B: { t: -15, th: 75, sh: 95, ua: 90, fa: 90 }, props: [{ t: 'db', at: 'ha' }] },
  bulgarian: { A: { t: -88, th: 80, sh: 90, ua: 92, fa: 90, ik2: [48, 124], f2: 180 }, B: { t: -74, th: 15, sh: 100, ua: 92, fa: 90, ik2: [48, 124], f2: 180 },
    props: [{ t: 'raw', s: BENCH(18, 58, 128) }, { t: 'db', at: 'ha' }] },
  hack_squat: { A: { t: -110, th: 80, sh: 80, ua: 60, fa: -40 }, B: { t: -110, th: 20, sh: 110, ua: 60, fa: -40 },
    props: [{ t: 'seg', a: 'hip', b: 'sh', off: [-7, 3], w: 8 }, { t: 'raw', s: '<line x1="80" y1="150" x2="150" y2="142" class="eqB"/>' }] },
  gluteator: { A: { t: -45, th: 90, sh: 90, ua: 60, fa: 0, th2: 100, sh2: 150 }, B: { t: -45, th: 90, sh: 90, ua: 60, fa: 0, th2: -170, sh2: 175 },
    props: [{ t: 'raw', s: '<rect x="122" y="60" width="9" height="36" rx="4" class="eq"/><line x1="135" y1="70" x2="135" y2="146" class="eqL"/>' }, { t: 'pad', at: 'an2', r: 6 }] },
  incline_db_press: { anchor: 'none', A: { hip: [75, 112], t: -145, th: 10, sh: 85, ua: 70, fa: -55 }, B: { hip: [75, 112], t: -145, th: 10, sh: 85, ua: -55, fa: -55 },
    props: [{ t: 'raw', s: '<line x1="80" y1="121" x2="28" y2="85" class="eqB"/><line x1="66" y1="114" x2="66" y2="146" class="eqL"/>' }, { t: 'db', at: 'ha' }] },
  cable_row: { anchor: 'none', A: { hip: [60, 122], t: -80, th: -10, sh: 10, f: -80, ua: 0, fa: 0 }, B: { hip: [60, 122], t: -97, th: -10, sh: 10, f: -80, ua: 160, fa: 5 },
    props: [{ t: 'raw', s: '<rect x="20" y="128" width="70" height="7" rx="3" class="eq"/><line x1="128" y1="104" x2="128" y2="146" class="eqB"/>' }, { t: 'cable', from: [178, 98], at: 'ha' }, { t: 'handle', at: 'ha' }] },
  seated_db_press: { anchor: 'none', A: { hip: [80, 112], t: -92, th: 0, sh: 90, ua: 160, fa: -80 }, B: { hip: [80, 112], t: -92, th: 0, sh: 90, ua: -95, fa: -90 },
    props: [{ t: 'raw', s: SEAT(76, 113, 34) + '<rect x="62" y="44" width="8" height="68" rx="3" class="eq"/>' }, { t: 'db', at: 'ha' }] },
  db_curl: { A: { t: -90, th: 90, sh: 90, ua: 92, fa: 90 }, B: { t: -90, th: 90, sh: 90, ua: 92, fa: -60 }, props: [{ t: 'db', at: 'ha' }] },
  triceps_ext: { A: { t: -80, th: 90, sh: 90, ua: 95, fa: -15 }, B: { t: -80, th: 90, sh: 90, ua: 95, fa: 88 },
    props: [{ t: 'cable', from: [128, 6], at: 'ha' }, { t: 'handle', at: 'ha' }] },
  // Widok z przodu: siedzisz, nogi rozchodzą się na boki
  abduction: { anchor: 'none', front: true, A: { hip: [100, 80], t: -90, th: 82, sh: 90, f: 0, th2: 98, sh2: 90, f2: 180, ua: 115, fa: 80, ua2: 65, fa2: 100 },
    B: { hip: [100, 80], t: -90, th: 40, sh: 95, f: 0, th2: 140, sh2: 85, f2: 180, ua: 115, fa: 80, ua2: 65, fa2: 100 },
    props: [{ t: 'raw', s: '<rect x="70" y="84" width="60" height="8" rx="3" class="eq"/>' }, { t: 'pad', at: 'kn', dx: 8, r: 7 }, { t: 'pad', at: 'kn2', dx: -8, r: 7 }] }
};

const L = { t: 45, th: 35, sh: 35, ua: 25, fa: 23, foot: 11 };
const dir = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
const add = (p, len, a) => { const d = dir(a); return [p[0] + d[0] * len, p[1] + d[1] * len]; };

function ik(H, T, a, b) {
  const dx = T[0] - H[0], dy = T[1] - H[1];
  const d = Math.min(Math.hypot(dx, dy), a + b - 0.01);
  const base = Math.atan2(dy, dx) * 180 / Math.PI;
  const off = Math.acos((a * a + d * d - b * b) / (2 * a * d)) * 180 / Math.PI;
  const k1 = add(H, a, base + off), k2 = add(H, a, base - off);
  return k1[1] > k2[1] ? k1 : k2;
}

function solve(p, anchor) {
  const J = {};
  J.hip = p.hip ? [...p.hip] : [0, 0];
  J.sh = add(J.hip, L.t, p.t); J.hd = add(J.sh, 12, p.t);
  J.kn = add(J.hip, L.th, p.th); J.an = add(J.kn, L.sh, p.sh); J.to = add(J.an, L.foot, p.f ?? 0);
  J.kn2 = add(J.hip, L.th, p.th2 ?? p.th); J.an2 = add(J.kn2, L.sh, p.sh2 ?? p.sh); J.to2 = add(J.an2, L.foot, p.f2 ?? p.f ?? 0);
  J.el = add(J.sh, L.ua, p.ua); J.ha = add(J.el, L.fa, p.fa);
  J.el2 = add(J.sh, L.ua, p.ua2 ?? p.ua); J.ha2 = add(J.el2, L.fa, p.fa2 ?? p.fa);
  if (anchor !== 'none') { const dx = 100 - J.an[0], dy = G - J.an[1]; for (const k in J) J[k] = [J[k][0] + dx, J[k][1] + dy]; }
  if (p.ik2) { J.an2 = [...p.ik2]; J.kn2 = ik(J.hip, J.an2, L.th, L.sh); J.to2 = add(J.an2, L.foot, p.f2 ?? 0); }
  return J;
}

function lerpPose(A, B, k) {
  const o = {};
  for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[key] ?? B[key], b = B[key] ?? A[key];
    o[key] = Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
  }
  return o;
}

const ln = (a, b, cls) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="${cls}"/>`;

function propSvg(pr, J) {
  const P = pr.at ? [J[pr.at][0] + (pr.dx || 0), J[pr.at][1] + (pr.dy || 0)] : null;
  switch (pr.t) {
    case 'raw': return pr.s;
    case 'plate': return `<circle cx="${P[0]}" cy="${P[1]}" r="${pr.r || 15}" class="wt"/><circle cx="${P[0]}" cy="${P[1]}" r="3" class="hub"/>`;
    case 'db': return pr.ang === 90
      ? `<g transform="translate(${P[0]},${P[1]})"><rect x="-2.5" y="-11" width="5" height="22" class="hub"/><rect x="-7" y="-15" width="14" height="6" rx="2" class="wt"/><rect x="-7" y="9" width="14" height="6" rx="2" class="wt"/></g>`
      : `<g transform="translate(${P[0]},${P[1]})"><rect x="-11" y="-2.5" width="22" height="5" class="hub"/><rect x="-15" y="-7" width="6" height="14" rx="2" class="wt"/><rect x="9" y="-7" width="6" height="14" rx="2" class="wt"/></g>`;
    case 'cable': return `<circle cx="${pr.from[0]}" cy="${pr.from[1]}" r="5" class="eq"/>` + ln(pr.from, P, pr.w ? 'eqB' : 'cab');
    case 'handle': return `<rect x="${P[0] - 4}" y="${P[1] - 7}" width="8" height="14" rx="3" class="hub"/>`;
    case 'bar': return ln([P[0] - 24, P[1]], [P[0] + 24, P[1]], 'barL');
    case 'pad': return `<circle cx="${P[0]}" cy="${P[1]}" r="${pr.r || 6}" class="eq"/>`;
    case 'plat': { const d = dir(pr.ang), h = (pr.len || 50) / 2; return ln([P[0] - d[0] * h, P[1] - d[1] * h], [P[0] + d[0] * h, P[1] + d[1] * h], 'eqB'); }
    case 'seg': { const o = pr.off || [0, 0]; return ln([J[pr.a][0] + o[0], J[pr.a][1] + o[1]], [J[pr.b][0] + o[0], J[pr.b][1] + o[1]], 'eqB'); }
  }
  return '';
}

function figureInner(ex, k) {
  const F = FIG[ex];
  if (!F) return `<line x1="0" y1="${G + 4}" x2="200" y2="${G + 4}" class="floor"/><g transform="translate(100,78)"><rect x="-34" y="-5" width="68" height="10" class="hub"/><rect x="-50" y="-22" width="14" height="44" rx="4" class="wt"/><rect x="36" y="-22" width="14" height="44" rx="4" class="wt"/></g><text x="100" y="128" fill="#9aa3ae" font-size="14" text-anchor="middle" font-family="system-ui">własne ćwiczenie</text>`;
  const J = solve(lerpPose(F.A, F.B, k), F.anchor);
  const back = F.front ? 'limb' : 'limb2';
  let s = `<line x1="0" y1="${G + 4}" x2="200" y2="${G + 4}" class="floor"/>`;
  const behind = F.props.filter(p => p.t === 'raw' || p.t === 'seg' || p.t === 'cable');
  const front = F.props.filter(p => !behind.includes(p));
  s += behind.map(p => propSvg(p, J)).join('');
  s += ln(J.hip, J.kn2, back) + ln(J.kn2, J.an2, back) + ln(J.an2, J.to2, back + ' ft');
  s += ln(J.sh, J.el2, back) + ln(J.el2, J.ha2, back);
  s += ln(J.hip, J.sh, 'torso');
  s += ln(J.hip, J.kn, 'limb') + ln(J.kn, J.an, 'limb') + ln(J.an, J.to, 'limb ft');
  s += `<circle cx="${J.hd[0].toFixed(1)}" cy="${J.hd[1].toFixed(1)}" r="9.5" class="head"/>`;
  s += front.map(p => propSvg(p, J)).join('');
  s += ln(J.sh, J.el, 'limb') + ln(J.el, J.ha, 'limb');
  return s;
}

const FIG_STYLE = `<style>.limb,.limb2,.torso{stroke-linecap:round;fill:none}.limb{stroke:#eef1f4;stroke-width:7}.limb2{stroke:#8b939e;stroke-width:7}.torso{stroke:#eef1f4;stroke-width:11}.ft{stroke-width:5}.head{fill:#eef1f4}.eq{fill:#3a414b}.eqL{stroke:#3a414b;stroke-width:4}.eqB{stroke:#4a525d;stroke-width:7;stroke-linecap:round}.wt{fill:#c6f432;stroke:#141a00;stroke-width:1.5}.hub{fill:#5b6470}.cab{stroke:#6b7480;stroke-width:1.6}.barL{stroke:#9aa3ae;stroke-width:4;stroke-linecap:round}.floor{stroke:#2c323b;stroke-width:2}</style>`;

function figureSvg(ex, k, cls = '') {
  return `<svg viewBox="0 0 200 160" class="fig ${cls}" data-fig="${ex}" role="img" aria-label="Ilustracja ćwiczenia">${FIG_STYLE}<g class="figG">${figureInner(ex, k)}</g></svg>`;
}

// Animacja: start → koniec → start, z krótką pauzą w obu pozycjach
let figRAF = null;
function animateFigures(root) {
  cancelAnimationFrame(figRAF);
  const els = [...root.querySelectorAll('svg.fig.anim')];
  if (!els.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now(), P = 3600;
  const loop = now => {
    const ph = ((now - t0) % P) / P;
    let k = ph < .1 ? 0 : ph < .45 ? (ph - .1) / .35 : ph < .55 ? 1 : ph < .9 ? 1 - (ph - .55) / .35 : 0;
    k = (1 - Math.cos(k * Math.PI)) / 2;
    for (const el of els) if (el.isConnected) el.querySelector('.figG').innerHTML = figureInner(el.dataset.fig, k);
    if (!reduce && els.some(e => e.isConnected)) figRAF = requestAnimationFrame(loop);
  };
  figRAF = requestAnimationFrame(loop);
}

Object.assign(FIG, {
  back_squat: { A: { t: -86, th: 92, sh: 92, ua: 140, fa: -30 }, B: { t: -52, th: 8, sh: 110, ua: 170, fa: 0 }, props: [{ t: 'plate', at: 'sh', dx: -9, dy: -1, r: 13 }] },
  bench_press: { anchor: 'none', A: { hip: [80, 112], t: 180, th: 0, sh: 90, ua: 40, fa: -80 }, B: { hip: [80, 112], t: 180, th: 0, sh: 90, ua: -80, fa: -90 },
    props: [{ t: 'raw', s: BENCH(10, 95, 117) }, { t: 'plate', at: 'ha', r: 13 }] },
  barbell_rdl: { A: { t: -90, th: 90, sh: 90, ua: 92, fa: 90 }, B: { t: -15, th: 75, sh: 95, ua: 90, fa: 90 }, props: [{ t: 'plate', at: 'ha', r: 13 }] },
  leg_extension: { anchor: 'none', A: { hip: [80, 108], t: -95, th: 0, sh: 95, ua: 110, fa: 30 }, B: { hip: [80, 108], t: -95, th: 0, sh: 5, ua: 110, fa: 30 },
    props: [{ t: 'raw', s: SEAT(80, 110, 44) + '<rect x="62" y="50" width="8" height="58" rx="3" class="eq"/>' }, { t: 'pad', at: 'an', dy: -6, r: 6 }] },
  leg_curl: { anchor: 'none', A: { hip: [80, 108], t: -95, th: 0, sh: 5, ua: 110, fa: 30 }, B: { hip: [80, 108], t: -95, th: 0, sh: 120, ua: 110, fa: 30 },
    props: [{ t: 'raw', s: SEAT(80, 110, 44) + '<rect x="62" y="50" width="8" height="58" rx="3" class="eq"/>' }, { t: 'pad', at: 'an', dx: -4, dy: 6, r: 6 }, { t: 'pad', at: 'kn', dx: -12, dy: -9, r: 6 }] },
  lateral_raise: { anchor: 'none', front: true, A: { hip: [100, 76], t: -90, th: 86, sh: 90, f: 0, th2: 94, sh2: 90, f2: 180, ua: 95, fa: 88, ua2: 85, fa2: 92 },
    B: { hip: [100, 76], t: -90, th: 86, sh: 90, f: 0, th2: 94, sh2: 90, f2: 180, ua: 0, fa: -5, ua2: 180, fa2: 185 }, props: [{ t: 'db', at: 'ha', ang: 90 }, { t: 'db', at: 'ha2', ang: 90 }] },
  calf_raise: { anchor: 'none', A: { hip: [100, 76], t: -90, th: 90, sh: 90, f: 0, ua: 92, fa: 90 }, B: { hip: [100, 69], t: -90, th: 90, sh: 90, f: 35, ua: 92, fa: 90 },
    props: [{ t: 'db', at: 'ha' }] },
  glute_bridge: { anchor: 'none', A: { hip: [80, 136], t: 180, th: -40, sh: 80, ua: 10, fa: 0 }, B: { hip: [84, 116], t: 152, th: -10, sh: 95, ua: 30, fa: 0 }, props: [] },
  cable_kickback: { A: { t: -70, th: 90, sh: 90, ua: 15, fa: 0, th2: 95, sh2: 95 }, B: { t: -70, th: 90, sh: 90, ua: 15, fa: 0, th2: 150, sh2: 155 },
    props: [{ t: 'raw', s: '<line x1="150" y1="20" x2="150" y2="146" class="eqB"/>' }, { t: 'cable', from: [150, 140], at: 'an2' }] },
  crunch: { anchor: 'none', A: { hip: [90, 140], t: 180, th: -50, sh: 75, ua: -40, fa: 170 }, B: { hip: [90, 140], t: -150, th: -50, sh: 75, ua: -10, fa: -160 }, props: [] }
});
