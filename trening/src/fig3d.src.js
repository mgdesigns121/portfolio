// Animowany manekin 3D (biały, błyszczący) z podświetlonymi pracującymi mięśniami.
// Korzysta z póz z figures.js (FIG, solve, lerpPose, G). Budowany do ../fig3d.js (esbuild).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, Group, Vector3, Quaternion, Color,
  SphereGeometry, CylinderGeometry, BoxGeometry, PlaneGeometry, MeshPhysicalMaterial, MeshStandardMaterial,
  ShadowMaterial, HemisphereLight, DirectionalLight, PCFShadowMap, SRGBColorSpace, ACESFilmicToneMapping,
  LatheGeometry, SplineCurve, Vector2, Matrix4, PMREMGenerator
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Profil tułowia kobiety (promień względny vs wysokość od biodra do barku): miednica – talia – żebra – barki
const PROFILE = new SplineCurve([[0, -0.16], [0.62, -0.13], [0.93, -0.03], [1.0, 0.1], [0.9, 0.26], [0.74, 0.42], [0.79, 0.56], [0.92, 0.7], [0.93, 0.84], [0.8, 0.96], [0.5, 1.05], [0, 1.09]].map(([r, h]) => new Vector2(r, h))).getPoints(90);
const lathePart = (h0, h1) => {
  const at = h => { for (let i = 1; i < PROFILE.length; i++) { const a = PROFILE[i - 1], b = PROFILE[i]; if (b.y >= h) { const t = (h - a.y) / ((b.y - a.y) || 1); return new Vector2(a.x + (b.x - a.x) * t, h); } } return PROFILE.at(-1).clone(); };
  const pts = [at(h0), ...PROFILE.filter(p => p.y > h0 && p.y < h1), at(h1)].map(p => new Vector2(Math.max(p.x, 0.0001), p.y));
  return new LatheGeometry(pts, 48);
};

const S = 1 / 50; // jednostki 2D → świat
const UP = new Vector3(0, 1, 0);

// Które partie świecą na czerwono
const HL = {
  smith_squat: ['thigh', 'glute'], deadlift: ['thigh', 'glute', 'back'], reverse_lunge: ['thigh', 'glute'], leg_press: ['thigh', 'glute'],
  hip_thrust: ['glute'], machine_press: ['chest', 'arm'], db_row: ['back', 'arm'], shoulder_press: ['delt', 'arm'], lat_pulldown: ['back', 'arm'],
  plank: ['abs'], hyperext: ['back', 'glute'], goblet_squat: ['thigh', 'glute'], db_deadlift: ['thigh', 'glute'], bulgarian: ['glute', 'thigh'],
  hack_squat: ['thigh'], gluteator: ['glute'], incline_db_press: ['chest', 'delt'], cable_row: ['back', 'arm'], seated_db_press: ['delt', 'arm'],
  db_curl: ['arm'], triceps_ext: ['arm'], abduction: ['glute'], back_squat: ['thigh', 'glute'], bench_press: ['chest', 'arm'],
  barbell_rdl: ['thigh', 'glute'], leg_extension: ['thigh'], leg_curl: ['thigh'], lateral_raise: ['delt'], calf_raise: ['calf'],
  glute_bridge: ['glute'], cable_kickback: ['glute'], crunch: ['abs']
};

export function has3d(ex) { return !!(window.FIG && window.FIG[ex] || (typeof FIG !== 'undefined' && FIG[ex])); }

export function mount(el, ex) {
  const F = FIG[ex];
  const hl = new Set(HL[ex] || []);
  const W = () => el.clientWidth, H = () => el.clientHeight;

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  el.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  const camera = new PerspectiveCamera(32, W() / H(), 0.1, 100);

  scene.add(new HemisphereLight(0xeef3ff, 0x1a3a9a, 0.9));
  const key = new DirectionalLight(0xffffff, 2.0);
  key.position.set(3, 6, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 });
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new DirectionalLight(0x9fc0ff, 1.4); rim.position.set(-4, 3, -5); scene.add(rim);

  const floorY = -(G + 4) * S;
  const floor = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.28 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = floorY; floor.receiveShadow = true;
  scene.add(floor);

  // Materiały
  const skin = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 });
  const red = new MeshPhysicalMaterial({ color: 0xe8392c, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2, emissive: new Color(0xff2a1a), emissiveIntensity: 0.15, envMapIntensity: 0.6 });
  const metal = new MeshStandardMaterial({ color: 0x3b4252, roughness: 0.35, metalness: 0.7 });
  const pad = new MeshStandardMaterial({ color: 0x1d2230, roughness: 0.6 });
  const iron = new MeshStandardMaterial({ color: 0x15171c, roughness: 0.45, metalness: 0.5 });
  const accent = new MeshStandardMaterial({ color: 0xc6f432, roughness: 0.5 });
  const cable = new MeshStandardMaterial({ color: 0x9aa3ae, roughness: 0.4, metalness: 0.6 });
  const M = part => hl.has(part) ? red : skin;

  const root = new Group(); scene.add(root);
  const geoS = new SphereGeometry(1, 28, 20);
  const geoC = r => new CylinderGeometry(r[0], r[1], 1, 24, 1, true);
  const shadowy = m => { m.castShadow = true; m.receiveShadow = true; return m; };

  // ---- ciało ----
  const seg = (r, mat) => { const g = new Group(); const c = shadowy(new Mesh(geoC(r), mat)); g.add(c); root.add(g); g.userData.c = c; return g; };
  const ball = (r, mat) => { const m = shadowy(new Mesh(geoS, mat)); m.scale.setScalar(r * S); root.add(m); return m; };
  const trunk = (h0, h1, mat) => { const m = shadowy(new Mesh(lathePart(h0, h1), mat)); m.userData.s = [14.5 * S, 45 * S, 9.6 * S]; root.add(m); return m; };
  const ell = (sx, sy, sz, mat) => { const m = shadowy(new Mesh(geoS, mat)); m.userData.s = [sx * S, sy * S, sz * S]; root.add(m); return m; };

  const body = {
    head: ell(6.6, 8.6, 7.6, skin), neck: seg([2.5 * S, 3.0 * S], skin),
    pelvis: trunk(-0.16, 0.31, skin), waist: trunk(0.29, 0.57, M('abs')), chest: trunk(0.55, 1.09, M(hl.has('chest') ? 'chest' : 'back')),
    bustL: ball(4.4, M('chest')), bustR: ball(4.4, M('chest')),
    gluL: ball(7.4, M('glute')), gluR: ball(7.4, M('glute')),
    shL: ball(4.3, M('delt')), shR: ball(4.3, M('delt')),
    legs: [0, 1].map(() => ({ hip: ball(7.0, M('thigh')), th: seg([7.1 * S, 4.6 * S], M('thigh')), kn: ball(4.4, skin), sh: seg([4.4 * S, 2.5 * S], M('calf')), calf: ell(4.3, 7.5, 4.6, M('calf')), an: ball(2.5, skin), ft: seg([2.5 * S, 2.0 * S], skin), toe: ball(2.0, skin) })),
    arms: [0, 1].map(() => ({ ua: seg([3.3 * S, 2.6 * S], M('arm')), el: ball(2.6, skin), fa: seg([2.5 * S, 1.9 * S], skin), ha: ball(2.4, skin) }))
  };

  const tmpQ = new Quaternion(), tmpV = new Vector3();
  function place(g, a, b) {
    tmpV.subVectors(b, a); const len = tmpV.length() || 1e-4;
    g.position.copy(a).addScaledVector(tmpV, 0.5);
    g.quaternion.setFromUnitVectors(UP, tmpV.normalize());
    g.userData.c.scale.set(1, len, 1);
  }
  function orient(m, pos, u, l, f) {
    m.position.copy(pos);
    // osie elipsoidy: x = bok (l), y = wzdłuż tułowia (u), z = przód (f)
    const q = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(l, u, f));
    m.quaternion.copy(q);
    const s = m.userData.s; if (s) m.scale.set(s[0], s[1], s[2]);
  }

  // ---- sprzęt ----
  const front = !!F.front;
  if (ex === 'abduction') F.seated3d = true;
  const LAT = front ? new Vector3(-1, 0, 0) : new Vector3(0, 0, 1); // oś boczna postaci
  const to3 = (p, side = 0) => new Vector3(p[0] * S, -p[1] * S, 0).addScaledVector(LAT, side * S);
  const DEPTH = 34; // głębokość ławek/siedzisk (jedn. 2D)
  const STROKE = { eqL: 4, eqB: 7, barL: 4, cab: 1.6 };

  function staticFromSvg(svg) {
    const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`, 'image/svg+xml');
    doc.querySelectorAll('rect').forEach(r => {
      const x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width'), h = +r.getAttribute('height');
      const m = shadowy(new Mesh(new BoxGeometry(w * S, h * S, DEPTH * S), pad));
      m.position.copy(to3([x + w / 2, y + h / 2])); if (F.seated3d) m.position.z += 14 * S;
      root.add(m);
    });
    doc.querySelectorAll('line').forEach(l => {
      const cls = l.getAttribute('class'); if (cls === 'floor') return;
      const a = to3([+l.getAttribute('x1'), +l.getAttribute('y1')]), b = to3([+l.getAttribute('x2'), +l.getAttribute('y2')]);
      const r = (STROKE[cls] || 4) / 2;
      const isBar = cls === 'eqB';
      // grube linie (oparcia, platformy) jako płaskie belki szerokie na głębokość ławki
      if (isBar) {
        const g = new Group(); const len = a.distanceTo(b);
        const m = shadowy(new Mesh(new BoxGeometry(r * 2 * S, len, DEPTH * S), pad)); g.add(m);
        g.position.copy(a).add(b).multiplyScalar(0.5);
        g.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
        root.add(g);
      } else {
        for (const side of front ? [0] : [-DEPTH / 2 + 3, DEPTH / 2 - 3]) {
          const g = seg([r * S, r * S], metal); place(g, a.clone().addScaledVector(LAT, side * S), b.clone().addScaledVector(LAT, side * S));
        }
      }
    });
    doc.querySelectorAll('circle').forEach(c => {
      const r = +c.getAttribute('r'); const m = shadowy(new Mesh(new CylinderGeometry(r * S, r * S, 14 * S, 24), pad));
      m.position.copy(to3([+c.getAttribute('cx'), +c.getAttribute('cy')])); m.quaternion.setFromUnitVectors(UP, LAT);
      root.add(m);
    });
  }

  const dyn = []; // elementy przyczepione do stawów
  const mirrored = F.A.ua2 === undefined && F.B.ua2 === undefined; // obie ręce robią to samo
  function barbell(r) {
    const g = new Group();
    const bar = new Mesh(new CylinderGeometry(1.3 * S, 1.3 * S, 120 * S, 16), metal); g.add(bar);
    for (const s of [-1, 1]) {
      const p = shadowy(new Mesh(new CylinderGeometry(r * S, r * S, 6 * S, 40), iron)); p.position.y = s * 46 * S; g.add(p);
      const rimM = new Mesh(new CylinderGeometry(r * 0.35 * S, r * 0.35 * S, 6.4 * S, 24), accent); rimM.position.y = s * 46 * S; g.add(rimM);
    }
    g.quaternion.setFromUnitVectors(UP, LAT); root.add(g); g.traverse(o => o.isMesh && (o.castShadow = true)); return g;
  }
  function dumbbell() {
    const g = new Group();
    g.add(new Mesh(new CylinderGeometry(1.2 * S, 1.2 * S, 16 * S, 12), metal));
    for (const s of [-1, 1]) { const b = new Mesh(new CylinderGeometry(4.6 * S, 4.6 * S, 5 * S, 20), iron); b.position.y = s * 8 * S; g.add(b); }
    g.traverse(o => o.isMesh && (o.castShadow = true)); root.add(g); return g;
  }
  for (const pr of F.props) {
    if (pr.t === 'raw') staticFromSvg(pr.s);
    else if (pr.t === 'plate') dyn.push({ pr, g: barbell(pr.r || 15) });
    else if (pr.t === 'db') {
      dyn.push({ pr, g: dumbbell(), arm: 0 });
      if (mirrored && pr.at === 'ha' && pr.ang !== 90 && !front) dyn.push({ pr: { ...pr, at: 'ha2' }, g: dumbbell(), arm: 1 });
    }
    else if (pr.t === 'cable') { const p = ball(4, metal); p.position.copy(to3(pr.from)); dyn.push({ pr, g: seg([0.6 * S, 0.6 * S], cable) }); }
    else if (pr.t === 'handle' || pr.t === 'bar') { const g = seg([1.4 * S, 1.4 * S], metal); dyn.push({ pr, g }); }
    else if (pr.t === 'pad') { const m = shadowy(new Mesh(new CylinderGeometry((pr.r || 6) * S, (pr.r || 6) * S, 22 * S, 20), pad)); m.quaternion.setFromUnitVectors(UP, LAT); root.add(m); dyn.push({ pr, g: m }); }
    else if (pr.t === 'plat' || pr.t === 'seg') { const g = new Group(); const m = shadowy(new Mesh(new BoxGeometry(1, 1, DEPTH * S), pad)); g.add(m); root.add(g); dyn.push({ pr, g, m }); }
  }

  // ---- pozowanie ----
  const HIPW = 8.2, SHW = 12.2;
  const knee3 = [];
  function pose(k) {
    const J = solve(lerpPose(F.A, F.B, k), F.anchor);
    const hip = to3(J.hip), sh = to3(J.sh);
    const u = sh.clone().sub(hip).normalize();
    let f = new Vector3().crossVectors(u, LAT).normalize();
    const l = new Vector3().crossVectors(u, f).normalize();

    // boki kończyn: z boku – noga/ręka 1 bliżej kamery; z przodu – według kierunku kończyny
    const sideOf = (a, b, w, i) => front ? Math.sign((J[b][0] - J[a][0]) || (i ? -1 : 1)) * -w : (i ? -w : w);
    const legSide = [sideOf('hip', 'kn', HIPW, 0), sideOf('hip', 'kn2', HIPW, 1)];
    const armSide = [sideOf('sh', 'el', SHW, 0), sideOf('sh', 'el2', SHW, 1)];
    const jt = (name, side) => to3(J[name], side);

    // tułów
    const at = t => hip.clone().addScaledVector(u, 45 * S * t);
    for (const m of [body.pelvis, body.waist, body.chest]) orient(m, hip, u, l, f);
    for (const [m, s] of [[body.bustL, -1], [body.bustR, 1]]) m.position.copy(at(0.74)).addScaledVector(f, 6.4 * S).addScaledVector(LAT, s * 5.2 * S);
    for (const [m, s] of [[body.gluL, -1], [body.gluR, 1]]) m.position.copy(at(0.02)).addScaledVector(f, -4.6 * S).addScaledVector(LAT, s * 6.2 * S);
    for (const [m, s] of [[body.shL, -1], [body.shR, 1]]) m.position.copy(sh).addScaledVector(LAT, s * (SHW - 1) * S).addScaledVector(u, -1.5 * S);
    const head = to3(J.hd);
    place(body.neck, sh.clone().addScaledVector(u, -2 * S), head.clone().addScaledVector(u, -4 * S));
    orient(body.head, head, u, l, f);

    // nogi
    [['kn', 'an', 'to'], ['kn2', 'an2', 'to2']].forEach(([kn, an, to], i) => {
      const L = body.legs[i], s = legSide[i];
      const H = hip.clone().addScaledVector(LAT, s * S).addScaledVector(u, -1 * S);
      let K = jt(kn, s), A = jt(an, s), T = jt(to, s);
      if (F.seated3d) { // siad: uda do przodu, odwodzenie w płaszczyźnie poziomej
        const dx = (J[kn][0] - J.hip[0]) * S, fwdLen = Math.sqrt(Math.max(0, (35 * S) ** 2 - dx * dx));
        K = H.clone().add(new Vector3(dx, -2 * S, fwdLen));
        A = K.clone().add(new Vector3(dx * 0.15, -35 * S, 2 * S)); T = A.clone().add(new Vector3(0, -1 * S, 10 * S));
      }
      knee3[i] = K;
      L.hip.position.copy(H); place(L.th, H, K); L.kn.position.copy(K); place(L.sh, K, A);
      orient(L.calf, K.clone().lerp(A, 0.32).addScaledVector(f, -1.0 * S), A.clone().sub(K).normalize().negate(), l, f);
      L.an.position.copy(A); place(L.ft, A, T); L.toe.position.copy(T);
    });
    // ręce
    [['el', 'ha'], ['el2', 'ha2']].forEach(([el, ha], i) => {
      const R = body.arms[i], s = armSide[i];
      const Sp = sh.clone().addScaledVector(LAT, s * S).addScaledVector(u, -2 * S), E = jt(el, s), Hh = jt(ha, s);
      place(R.ua, Sp, E); R.el.position.copy(E); place(R.fa, E, Hh); R.ha.position.copy(Hh);
    });

    // sprzęt ruchomy
    const sideFor = (at, t) => at === 'ha2' ? armSide[1] : at === 'ha' ? (t === 'db' || front ? armSide[0] : 0)
      : /2$/.test(at) && at !== 'ha2' ? legSide[1] : /^(kn|an|to)$/.test(at) ? (front ? legSide[0] : 0) : 0;
    const fwd = front ? new Vector3(0, 0, 1) : LAT;
    for (const d of dyn) {
      const { pr } = d;
      const P = pr.at ? to3([J[pr.at][0] + (pr.dx || 0), J[pr.at][1] + (pr.dy || 0)], sideFor(pr.at, pr.t)) : null;
      if (pr.t === 'plate') d.g.position.copy(P);
      else if (pr.t === 'db') {
        if (pr.ang === 90) { d.g.position.copy(to3(J[pr.at])); d.g.quaternion.identity(); }
        else { d.g.position.copy(P); d.g.quaternion.setFromUnitVectors(UP, fwd); }
      }
      else if (pr.t === 'cable') place(d.g, to3(pr.from), P);
      else if (pr.t === 'handle') { const a = P.clone().addScaledVector(LAT, -10 * S), b = P.clone().addScaledVector(LAT, 10 * S); place(d.g, front ? P.clone().addScaledVector(UP, -6 * S) : a, front ? P.clone().addScaledVector(UP, 6 * S) : b); }
      else if (pr.t === 'bar') place(d.g, P.clone().addScaledVector(LAT, -36 * S), P.clone().addScaledVector(LAT, 36 * S));
      else if (pr.t === 'pad') {
        if (F.seated3d && /^kn/.test(pr.at)) { const K = knee3[pr.at === 'kn' ? 0 : 1]; d.g.position.copy(K).add(new Vector3(Math.sign(pr.dx || 1) * 7 * S, 0, -6 * S)); d.g.quaternion.identity(); }
        else d.g.position.copy(P);
      }
      else if (pr.t === 'plat' || pr.t === 'seg') {
        let a, b, w;
        if (pr.t === 'plat') { const dd = [Math.cos(pr.ang * Math.PI / 180), Math.sin(pr.ang * Math.PI / 180)], h = (pr.len || 50) / 2; a = to3([J[pr.at][0] + (pr.dx || 0) - dd[0] * h, J[pr.at][1] + (pr.dy || 0) - dd[1] * h]); b = to3([J[pr.at][0] + (pr.dx || 0) + dd[0] * h, J[pr.at][1] + (pr.dy || 0) + dd[1] * h]); w = 6; }
        else { const o = pr.off || [0, 0]; a = to3([J[pr.a][0] + o[0], J[pr.a][1] + o[1]]); b = to3([J[pr.b][0] + o[0], J[pr.b][1] + o[1]]); w = pr.w || 8; }
        d.g.position.copy(a).add(b).multiplyScalar(0.5);
        d.g.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
        d.m.scale.set(w * S, a.distanceTo(b), 1);
      }
    }
    red.emissiveIntensity = 0.12 + 0.45 * k;
  }

  // ---- kamera: obrót palcem ----
  pose(0);
  const box = { min: new Vector3(1e9, 1e9, 1e9), max: new Vector3(-1e9, -1e9, -1e9) };
  for (const k of [0, 1]) { pose(k); root.updateMatrixWorld(true); root.traverse(o => { if (o.isMesh) { const p = new Vector3(); o.getWorldPosition(p); box.min.min(p); box.max.max(p); } }); }
  const center = box.min.clone().add(box.max).multiplyScalar(0.5);
  const size = Math.max(box.max.x - box.min.x, box.max.y - box.min.y, 1.6);
  let az = front ? 0.35 : 0.72, el2 = 0.16, dist = size * 1.95 + 1.2;
  const az0 = az;
  function setCam() {
    camera.position.set(center.x + Math.sin(az) * Math.cos(el2) * dist, center.y + Math.sin(el2) * dist, center.z + Math.cos(az) * Math.cos(el2) * dist);
    camera.lookAt(center);
  }
  setCam();
  let drag = null, lastTap = 0;
  const cv = renderer.domElement; cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az, el: el2 }; cv.setPointerCapture(e.pointerId); const n = Date.now(); if (n - lastTap < 300) { az = az0; el2 = 0.16; setCam(); } lastTap = n; });
  cv.addEventListener('pointermove', e => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.012; el2 = Math.max(-0.1, Math.min(1.1, drag.el + (e.clientY - drag.y) * 0.006)); setCam(); });
  const end = () => drag = null; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

  // ---- animacja ----
  let raf = 0, alive = true; const t0 = performance.now(), P = 3600;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now) {
    if (!alive) return;
    if (!el.isConnected) return dispose();
    const ph = ((now - t0) % P) / P;
    let k = ph < .1 ? 0 : ph < .45 ? (ph - .1) / .35 : ph < .55 ? 1 : ph < .9 ? 1 - (ph - .55) / .35 : 0;
    k = (1 - Math.cos(k * Math.PI)) / 2;
    pose(reduce ? 1 : k);
    const w = W(), h = H();
    if (cv.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  function dispose() {
    alive = false; cancelAnimationFrame(raf);
    scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); } });
    [skin, red, metal, pad, iron, accent, cable].forEach(m => m.dispose());
    envTex.dispose(); pmrem.dispose();
    renderer.dispose(); renderer.forceContextLoss?.(); cv.remove();
  }
  return { dispose };
}
