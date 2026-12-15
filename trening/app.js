'use strict';
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => (Math.round(n * 100) / 100).toString().replace('.', ',');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const dateStr = t => new Date(t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
const e1rm = (w, r) => r > 0 ? w * (1 + r / 30) : 0; // wzór Epleya

// ---------- Pamięć ----------
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};
// Osoby na jednym telefonie: każda ma osobne treningi, profil i pomiary (filmy są wspólne)
let users = store.get('tr_users', [{ id: 'u1' }]);
const cur = users.some(u => u.id === localStorage.getItem('tr_cur')) ? localStorage.getItem('tr_cur') : 'u1';
const K = k => cur === 'u1' ? 'tr_' + k : `tr_${cur}_${k}`;
let sessions = store.get(K('sessions'), []);
let draft = store.get(K('draft'), null);
// Własne ćwiczenia i własny plan (każda osoba osobno)
let customEx = store.get(K('customEx'), {});
Object.assign(EXERCISES, customEx);
let PLAN = store.get(K('plan'), null) || TRAINER_PLAN;
const ownPlan = () => !!localStorage.getItem(K('plan'));
if (draft && !PLAN.some(d => d.id === draft.day)) draft = null;
const dayLabel = s => { const d = PLAN.find(x => x.id === s.day); return d ? `${d.name}${d.title ? ': ' + d.title : ''}` : (s.dayName || 'Trening'); };
let links = store.get('tr_links', {});
const saveSessions = () => store.set(K('sessions'), sessions);
const saveDraft = () => store.set(K('draft'), draft);

// Wideo w IndexedDB (działa offline)
const idb = new Promise((res, rej) => {
  const r = indexedDB.open('tr_videos', 2);
  r.onupgradeneeded = () => { for (const n of ['v', 'p']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const bin = st => ({
  async get(k) { const db = await idb; return new Promise(r => { const q = db.transaction(st).objectStore(st).get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); },
  async put(k, v) { const db = await idb; return new Promise((r, j) => { const t = db.transaction(st, 'readwrite'); t.objectStore(st).put(v, k); t.oncomplete = r; t.onerror = () => j(t.error); }); },
  async del(k) { const db = await idb; return new Promise(r => { const t = db.transaction(st, 'readwrite'); t.objectStore(st).delete(k); t.oncomplete = r; }); }
});
const vid = bin('v'), photos = bin('p');

// Linki YouTube: watch?v=, youtu.be/, shorts/, embed/, live/ (+ czas startu)
function findUrl(t) { const m = String(t || '').match(/https?:\/\/[^\s<>"']+/i); return m ? m[0] : null; }
function ytParse(u) {
  if (!u) return null;
  let url; try { url = new URL(u); } catch { return null; }
  const h = url.hostname.replace(/^(www|m|music)\./, '');
  let id = null, short = false;
  if (h === 'youtu.be') id = url.pathname.slice(1).split('/')[0];
  else if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
    const p = url.pathname.split('/').filter(Boolean);
    if (p[0] === 'watch') id = url.searchParams.get('v');
    else if (['shorts', 'embed', 'live', 'v'].includes(p[0])) { id = p[1]; short = p[0] === 'shorts'; }
  }
  if (!id || !/^[\w-]{6,20}$/.test(id)) return null;
  const t = url.searchParams.get('t') || url.searchParams.get('start') || '';
  let start = 0; const mm = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (mm) start = (+mm[1] || 0) * 3600 + (+mm[2] || 0) * 60 + (+mm[3] || 0);
  return { id, short, start };
}

// Manekin 3D (ładowany na żądanie; bez WebGL zostaje ilustracja 2D)
let live3d = [];
const fig3dSlot = ex => FIG[ex]
  ? `<div class="v3d" data-ex="${ex}">${figureSvg(ex, 0, 'anim big')}<span class="v3dhint">↔ przesuń palcem, aby obrócić · 2× stuknij = reset</span></div>`
  : figureSvg(ex, 0, 'anim big');
function mount3d(root) {
  const boxes = root.querySelectorAll('.v3d'); if (!boxes.length) return;
  import('./fig3d.js').then(m => boxes.forEach(box => {
    if (!box.isConnected) return;
    try { const h = m.mount(box, box.dataset.ex); box.querySelector('svg.fig')?.remove(); box.classList.add('on'); live3d.push(h); }
    catch (e) { console.warn('3D niedostępne', e); }
  })).catch(e => console.warn('3D niedostępne', e));
}
function drop3d() { live3d.forEach(h => h.dispose()); live3d = []; }

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 2200);
}

// ---------- Sugestie ciężaru ----------
const roundTo = (x, inc) => Math.max(0, Math.round(x / inc) * inc);

function exHistory(ex, max) {
  const out = [];
  for (const s of [...sessions].sort((a, b) => b.date - a.date))
    for (const it of s.items)
      if (it.ex === ex && (max == null || it.max === max) && it.sets.some(x => x.done)) out.push({ ...it, date: s.date });
  return out;
}

function analyse(it) {
  const done = it.sets.filter(s => s.done && s.r != null);
  const w = Math.max(0, ...done.map(s => s.w || 0));
  const atW = done.filter(s => (s.w || 0) === w);
  const target = it.t ?? it.max;
  return {
    w, done,
    top: done.length >= it.plannedSets && done.every(s => s.r >= (EXERCISES[it.ex].time ? target : it.max)),
    min: done.length >= it.plannedSets && done.every(s => s.r >= it.min),
    best: Math.max(0, ...done.map(s => e1rm(s.w || 0, s.r))),
    atW
  };
}

function suggest(item) {
  const E = EXERCISES[item.ex];
  const h = exHistory(item.ex, item.max);
  if (E.time) {
    if (!h.length) return { val: item.max, kind: 'new', msg: `Cel: ${item.max} s na serię.` };
    const a = analyse(h[0]); const t = h[0].t ?? item.max;
    if (a.top && h[0].feel !== 'hard') return { val: t + 5, kind: 'up', msg: `Ostatnio wszystkie serie po ${t} s – wydłuż do ${t + 5} s.` };
    return { val: t, kind: 'same', msg: `Utrzymaj ${t} s, aż wszystkie serie będą pewne.` };
  }
  const inc = E.inc;
  if (!h.length) {
    const other = exHistory(item.ex).filter(x => x.max !== item.max);
    if (other.length) {
      const best = analyse(other[0]).best;
      if (best > 0) {
        const v = roundTo(best / (1 + item.max / 30) * 0.95, inc);
        return { val: v, kind: 'new', msg: `Wyliczone z Twojego wyniku na ${other[0].max} powt. (z lekkim zapasem). Sprawdź pierwszą serię.` };
      }
    }
    return { val: null, kind: 'new', msg: `Pierwszy raz: dobierz ciężar, z którym zrobisz ${item.max} powtórzeń z zapasem ok. 2 powtórzeń. Od następnego razu aplikacja podpowie.` };
  }
  const last = h[0], a = analyse(last);
  const range = item.min !== item.max ? `${item.min}–${item.max}` : item.max;
  if (a.top) {
    if (last.feel === 'easy') return { val: a.w + 2 * inc, kind: 'up', msg: `Ostatnio ${fmt(a.w)} kg było łatwe i zrobione w całości – większy skok (+${fmt(2 * inc)} kg).` };
    if (last.feel === 'hard') return { val: a.w, kind: 'same', msg: `Zrobione, ale ciężko. Zostań przy ${fmt(a.w)} kg, aż pójdzie pewnie.` };
    return { val: a.w + inc, kind: 'up', msg: `Ostatnio ${fmt(a.w)} kg × wszystkie serie po ${item.max} – dodaj ${fmt(inc)} kg.` };
  }
  if (a.min && item.min !== item.max) return { val: a.w, kind: 'same', msg: `Zostań przy ${fmt(a.w)} kg i dobijaj powtórzenia do ${item.max} w każdej serii.` };
  const prev = h[1];
  if (prev) {
    const pa = analyse(prev);
    if (pa.w === a.w && !pa.top) {
      const v = roundTo(a.w * 0.9, inc);
      return { val: v, kind: 'down', msg: `Dwa razy z rzędu nie weszło ${range} powt. na ${fmt(a.w)} kg – cofnij się ok. 10% i zbuduj od nowa.` };
    }
  }
  return { val: a.w, kind: 'same', msg: `Ostatnio nie wszystkie serie po ${range}. Spróbuj ponownie ${fmt(a.w)} kg.` };
}

const repsTxt = (i, E) => E.time ? `${i.sets} serie × ${i.max} sekund` : `${i.sets} serie × ${i.min === i.max ? i.max : i.min + '–' + i.max} powtórzeń`;
function lastLine(item) {
  const h = exHistory(item.ex, item.max)[0]; if (!h) return '';
  const E = EXERCISES[item.ex];
  const sets = h.sets.filter(s => s.done).map(s => E.time ? `${s.r}s` : `${fmt(s.w || 0)}×${s.r}`).join(', ');
  return `Ostatnio (${dateStr(h.date)}): ${sets}`;
}

// ---------- Timer przerwy ----------
let timerEnd = 0, timerInt = null, audioCtx;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, .25, .5].forEach(d => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination); g.gain.setValueAtTime(.2, audioCtx.currentTime + d); o.start(audioCtx.currentTime + d); o.stop(audioCtx.currentTime + d + .15); });
  } catch {}
  navigator.vibrate?.([300, 150, 300]);
}
function startTimer(sec) {
  timerEnd = Date.now() + sec * 1000; $('#timer').hidden = false; $('#timer').classList.remove('done');
  clearInterval(timerInt); tick(); timerInt = setInterval(tick, 250);
}
function tick() {
  const left = Math.ceil((timerEnd - Date.now()) / 1000);
  if (left <= 0) { $('#timerTime').textContent = 'Do roboty!'; $('#timer').classList.add('done'); clearInterval(timerInt); beep(); setTimeout(() => { if (Date.now() >= timerEnd) $('#timer').hidden = true; }, 6000); return; }
  $('#timerTime').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}
$('#timerPlus').onclick = () => { timerEnd = Math.max(timerEnd, Date.now()) + 15000; $('#timer').classList.remove('done'); clearInterval(timerInt); timerInt = setInterval(tick, 250); tick(); };
$('#timerSkip').onclick = () => { clearInterval(timerInt); $('#timer').hidden = true; };
const restFor = item => EXERCISES[item.ex].time ? 45 : item.max <= 6 ? (EXERCISES[item.ex].inc >= 5 ? 150 : 120) : 75;

// ---------- Widoki ----------
function setHead(title, back) {
  $('#title').textContent = title; document.title = title + ' · Mój Trening';
  $('#back').hidden = !back; $('#back').onclick = () => location.hash = back;
  const h = location.hash; const tab = h.startsWith('#/progress') ? 'progress' : h.startsWith('#/settings') ? 'settings' : /^#\/(profile|measure)/.test(h) ? 'profile' : 'home';
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
}

function nextDayId() {
  const last = [...sessions].sort((a, b) => b.date - a.date)[0];
  if (!last) return PLAN[0]?.id;
  if (!PLAN.length) return null;
  const i = PLAN.findIndex(d => d.id === last.day);
  return PLAN[(i + 1) % PLAN.length].id;
}

function viewHome() {
  setHead('Mój Trening');
  const nxt = nextDayId();
  const weekAgo = Date.now() - 7 * 864e5;
  const thisWeek = sessions.filter(s => s.date > weekAgo).length;
  const prs = countPRs();
  let html = users.length > 1 || profile.name ? `<a class="hello" href="#/profile"><span class="avatar sm">${esc((profile.name || '?')[0].toUpperCase())}</span>Cześć, <b>${esc(profile.name || 'Bez imienia')}</b>${users.length > 1 ? '<span class="link" style="margin-left:auto">zmień osobę ›</span>' : ''}</a>` : '';
  html += `<div class="stats">
    <div class="stat"><b>${sessions.length}</b><span>treningów</span></div>
    <div class="stat"><b>${thisWeek}/4</b><span>w tym tygodniu</span></div>
    <div class="stat"><b>${prs}</b><span>rekordów</span></div></div>`;
  html += reminders().map(r => `<a class="card remind" href="#/measure">${r}</a>`).join('');
  if (draft) {
    const d = PLAN.find(x => x.id === draft.day);
    html += `<a class="card day" href="#/day/${d.id}" style="border-color:var(--acc)"><span class="tag">W TRAKCIE</span><h2>${d.name}: ${d.title}</h2><p class="muted small" style="margin:6px 0 0">Kontynuuj rozpoczęty trening</p></a>`;
  }
  if (!PLAN.length) html += '<div class="empty">📋<br>Twój plan jest pusty – dodaj dni i ćwiczenia.</div>';
  for (const d of PLAN) {
    const last = sessions.filter(s => s.day === d.id).sort((a, b) => b.date - a.date)[0];
    html += `<a class="card day" href="#/day/${d.id}">${d.id === nxt && !draft ? '<span class="tag">NASTĘPNY</span>' : ''}
      <h2>${d.name}</h2><div class="muted" style="font-weight:700">${d.title}</div>
      <ol>${d.items.map(i => `<li>${esc(EXERCISES[i.ex].name)} – ${i.sets}×${i.min === i.max ? i.max : i.min + '–' + i.max}${EXERCISES[i.ex].time ? ' s' : ''}</li>`).join('')}</ol>
      <p class="muted small" style="margin:8px 0 0">${last ? 'Ostatnio: ' + dateStr(last.date) : 'Jeszcze nie robiony'}</p></a>`;
  }
  html += `<a class="btn wide" href="#/plan" style="margin-top:4px">📋 ${ownPlan() ? 'Edytuj mój plan' : 'Plan od trenera · wpisz własny plan'}</a>`;
  app.innerHTML = html;
}

function newDraft(dayId) {
  const d = PLAN.find(x => x.id === dayId);
  return {
    day: dayId, start: Date.now(),
    items: d.items.map(i => {
      const s = suggest(i); const E = EXERCISES[i.ex];
      return {
        ex: i.ex, min: i.min, max: i.max, plannedSets: i.sets, note: i.note, feel: 'ok',
        t: E.time ? s.val : undefined,
        sets: Array.from({ length: i.sets }, () => ({ w: E.time ? null : (s.val ?? (E.bw ? 0 : null)), r: null, done: false }))
      };
    })
  };
}

function viewDay(dayId) {
  const d = PLAN.find(x => x.id === dayId); if (!d) return location.hash = '#/';
  if (draft && draft.day !== dayId) {
    const od = PLAN.find(x => x.id === draft.day);
    setHead(d.name, '#/');
    app.innerHTML = `<div class="card"><p>Masz rozpoczęty trening <b>${od.name}</b>. Co zrobić?</p>
      <a class="btn pri wide" href="#/day/${od.id}">Wróć do ${od.name}</a><div style="height:8px"></div>
      <button class="btn danger wide" id="discard">Porzuć go i zacznij ${d.name}</button></div>`;
    $('#discard').onclick = () => { draft = null; saveDraft(); viewDay(dayId); };
    return;
  }
  if (!draft) {
    setHead(`${d.name}: ${d.title}`, '#/');
    app.innerHTML = `<div class="card"><h2 style="font-size:20px">${d.name}: ${d.title}</h2>
      <p class="muted">${d.items.length} ćwiczeń. Ciężary zostaną podpowiedziane na podstawie poprzednich treningów.</p>
      <button class="btn pri wide" id="start">▶ Zacznij trening</button></div>` +
      d.items.map(i => `<a class="card row" href="#/ex/${i.ex}" style="text-decoration:none;padding:10px 14px"><span class="thumb sm">${figureSvg(i.ex, 1)}</span><div class="grow"><b>${esc(EXERCISES[i.ex].name)}</b><div class="reps sm">${repsTxt(i, EXERCISES[i.ex])}</div>${i.note ? `<div class="muted small">${esc(i.note)}</div>` : ''}</div><span class="link">›</span></a>`).join('');
    $('#start').onclick = () => { draft = newDraft(dayId); saveDraft(); keepAwake(true); viewDay(dayId); };
    return;
  }
  setHead(`${d.name}: ${d.title}`, '#/');
  app.innerHTML = draft.items.map((it, i) => {
    const E = EXERCISES[it.ex];
    const s = suggest(it);
    const unit = E.time ? 's' : 'kg';
    const sugVal = E.time ? `${s.val} s` : s.val != null ? `${fmt(s.val)} kg${E.db ? ' / hantla' : ''}` : '';
    return `<section class="card ex" data-i="${i}">
      <div class="exhead"><a href="#/ex/${it.ex}" class="thumb" aria-label="Instrukcja">${figureSvg(it.ex, 1)}<span>${links[it.ex] ? '🎬 film' : '▶ jak?'}</span></a>
        <div class="grow"><h3>${i + 1}. ${esc(E.name)}</h3>
        <div class="reps">${repsTxt({ sets: it.plannedSets, min: it.min, max: it.max }, E)}</div>
        <div class="meta">${it.note ? `<span class="chip hl">${esc(it.note)}</span>` : ''}<span class="chip">${esc(E.muscles)}</span></div></div></div>
      <div class="sug ${s.kind === 'new' ? 'new' : s.kind === 'down' ? 'down' : ''}">${sugVal ? `<b>${s.kind === 'up' ? '↑ ' : s.kind === 'down' ? '↓ ' : ''}${sugVal}</b><br>` : ''}<span class="small">${esc(s.msg)}</span></div>
      ${lastLine(it) ? `<p class="muted small" style="margin:0 0 8px">${esc(lastLine(it))}</p>` : ''}
      <div class="sets"><span class="h">#</span><span class="h">${E.time ? '' : 'kg' + (E.db ? ' (1 hantla)' : '')}</span><span class="h">${E.time ? 'sekundy' : 'powt.'}</span><span></span>
      ${it.sets.map((st, j) => `<span class="n">${j + 1}</span>
        ${E.time ? '<span></span>' : `<input inputmode="decimal" data-k="w" data-j="${j}" value="${st.w ?? ''}" placeholder="${E.bw ? '0 = ciało' : unit}">`}
        <input inputmode="numeric" data-k="r" data-j="${j}" value="${st.r ?? ''}" placeholder="${E.time ? (it.t ?? it.max) : it.max}">
        <button class="chk ${st.done ? 'on' : ''}" data-j="${j}" aria-label="Seria zrobiona">✓</button>`).join('')}
      </div>
      <div class="row" style="margin-top:8px;justify-content:space-between"><button class="link" data-add>+ seria</button>${it.sets.length > 1 ? '<button class="link" data-rm style="color:var(--soft)">− seria</button>' : ''}</div>
      <div class="small muted" style="margin-top:10px">Jak poszło? (wpływa na następną sugestię)</div>
      <div class="feel">${[['easy', '😎 Łatwo'], ['ok', '👍 W sam raz'], ['hard', '😮‍💨 Ciężko']].map(([k, l]) => `<button data-feel="${k}" class="${it.feel === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    </section>`;
  }).join('') + `<div class="finish"><button class="btn pri wide" id="finish">✔ Zakończ i zapisz trening</button></div>
  <div style="height:10px"></div><button class="btn danger wide" id="cancel">Anuluj trening</button>`;

  app.querySelectorAll('section.ex').forEach(sec => {
    const it = draft.items[+sec.dataset.i];
    sec.querySelectorAll('input').forEach(inp => inp.oninput = () => { it.sets[+inp.dataset.j][inp.dataset.k] = num(inp.value); saveDraft(); });
    sec.querySelectorAll('.chk').forEach(b => b.onclick = () => {
      const j = +b.dataset.j, st = it.sets[j];
      if (!st.done && st.r == null) { st.r = EXERCISES[it.ex].time ? (it.t ?? it.max) : it.max; sec.querySelector(`input[data-k=r][data-j="${j}"]`).value = st.r; }
      st.done = !st.done; b.classList.toggle('on', st.done);
      // przenieś ciężar do kolejnych pustych serii
      if (st.done && st.w != null) it.sets.slice(j + 1).forEach((n, k) => { if (!n.done && n.w == null) { n.w = st.w; const el = sec.querySelector(`input[data-k=w][data-j="${j + 1 + k}"]`); if (el) el.value = st.w; } });
      saveDraft();
      if (st.done) { const all = draft.items.every(x => x.sets.every(y => y.done)); if (!all) startTimer(restFor(it)); }
    });
    sec.querySelectorAll('[data-feel]').forEach(b => b.onclick = () => { it.feel = b.dataset.feel; saveDraft(); sec.querySelectorAll('[data-feel]').forEach(x => x.classList.toggle('on', x === b)); });
    sec.querySelector('[data-add]').onclick = () => { const l = it.sets.at(-1); it.sets.push({ w: l?.w ?? null, r: null, done: false }); saveDraft(); viewDay(dayId); };
    const rm = sec.querySelector('[data-rm]'); if (rm) rm.onclick = () => { it.sets.pop(); saveDraft(); viewDay(dayId); };
  });
  $('#finish').onclick = () => {
    const done = draft.items.reduce((a, x) => a + x.sets.filter(s => s.done).length, 0);
    if (!done) return toast('Odhacz ✓ przynajmniej jedną serię');
    const total = draft.items.reduce((a, x) => a + x.sets.length, 0);
    if (done < total && !confirm(`Odhaczone ${done} z ${total} serii. Zapisać mimo to?`)) return;
    const before = countPRs();
    const dd = PLAN.find(x => x.id === draft.day);
    const s = { id: Date.now(), day: draft.day, dayName: `${dd.name}${dd.title ? ': ' + dd.title : ''}`, date: Date.now(), minutes: Math.round((Date.now() - draft.start) / 60000), items: draft.items.map(x => ({ ...x, sets: x.sets.filter(y => y.done) })) };
    sessions.push(s); saveSessions(); draft = null; saveDraft();
    $('#timer').hidden = true; clearInterval(timerInt);
    const newPr = countPRs() - before;
    toast(newPr > 0 ? `Zapisano! 🏆 Nowe rekordy: ${newPr}` : 'Trening zapisany 💪');
    location.hash = '#/progress';
  };
  $('#cancel').onclick = () => { if (confirm('Na pewno usunąć ten niezapisany trening?')) { draft = null; saveDraft(); location.hash = '#/'; } };
}

async function viewExercise(ex) {
  const E = EXERCISES[ex]; if (!E) return location.hash = '#/';
  setHead(E.name, draft ? `#/day/${draft.day}` : '#/');
  const yt = `https://www.youtube.com/results?search_query=${encodeURIComponent(E.en + ' proper form')}`;
  const v = await vid.get(ex);
  const uses = PLAN.flatMap(d => d.items.filter(i => i.ex === ex).map(i => ({ d, i })));
  const y = ytParse(links[ex]);
  const online = navigator.onLine;
  app.innerHTML = `<div class="card">
    ${y ? (online ? `<div class="yt ${y.short ? 'short' : ''}"><iframe src="https://www.youtube-nocookie.com/embed/${y.id}?rel=0&playsinline=1&modestbranding=1${y.start ? '&start=' + y.start : ''}" title="Film instruktażowy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
      : `<div class="offnote">📶 Brak internetu – film z YouTube pojawi się, gdy wrócisz do sieci. Poniżej ilustracja i opis.</div>`) : ''}
    ${v ? `<video class="video" controls playsinline loop style="${y ? 'margin-top:10px' : ''}"></video>` : ''}
    ${!y && !v ? fig3dSlot(ex) : ''}
    ${uses.map(({ d, i }) => `<div class="repsBig"><small>${esc(d.name)}${d.title ? ' · ' + esc(d.title) : ''}</small>${repsTxt(i, E)}${i.note ? `<em>${esc(i.note)}</em>` : ''}</div>`).join('')}
    <div class="chip" style="display:inline-block;margin-top:10px">${esc(E.muscles)}</div>
  </div>
  ${y || v ? `<div class="card"><h3 style="font-size:15px;margin-bottom:8px">Ilustracja ruchu</h3>${fig3dSlot(ex)}</div>` : ''}
  <div class="card"><div class="frames" style="margin-top:0"><div>${figureSvg(ex, 0)}<span>1. Start</span></div><div>${figureSvg(ex, 1)}<span>2. ${FIG[ex]?.front ? 'Rozchylenie' : 'Koniec ruchu'}</span></div></div></div>
  <div class="card">
    <h3 style="font-size:15px;margin-bottom:8px">🎬 Mój film z YouTube</h3>
    ${y ? `<div class="row"><button class="btn grow" id="lchange">✏️ Zmień film</button><button class="btn danger" id="lrm">Usuń</button></div>` : `
    <ol class="small" style="padding-left:18px;margin:0 0 10px">
      <li>Kliknij „Szukaj na YouTube” i wybierz dobry film.</li>
      <li>W YouTube kliknij <b>Udostępnij → Trening</b> i wybierz to ćwiczenie<br><span class="muted">albo „Kopiuj link” i wklej go poniżej.</span></li>
    </ol>
    <a class="btn wide" href="${yt}" target="_blank" rel="noopener">🔎 Szukaj na YouTube</a>`}
    <div class="row" id="lbox" style="margin-top:10px;${y ? 'display:none' : ''}"><input class="txt" id="lnk" inputmode="url" placeholder="Wklej link z YouTube" value="${esc(links[ex] || '')}"><button class="btn pri" id="lsave">Zapisz</button></div>
    <p class="muted small" style="margin:8px 0 0">Film zostaje przypisany na stałe. YouTube wymaga internetu – bez sieci zobaczysz ilustrację i opis.</p>
  </div>
  <div class="card">
    <h3 style="font-size:15px;margin-bottom:8px">📹 Film z telefonu (działa offline)</h3>
    <div class="row" style="flex-wrap:wrap">
      <label class="btn grow">${v ? 'Zmień' : 'Dodaj'} nagranie<input type="file" accept="video/*" id="vfile" hidden></label>
      ${v ? '<button class="btn danger" id="vdel">Usuń</button>' : ''}
    </div>
    <p class="muted small" style="margin:6px 0 0">Np. nagranie trenera pokazującego ćwiczenie.</p>
  </div>
  ${E.setup?.length ? `<div class="card sec"><h3>Ustawienie</h3><ol>${E.setup.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
  ${E.steps?.length ? `<div class="card sec"><h3>Wykonanie</h3><ol>${E.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
  ${E.errors?.length ? `<div class="card sec"><h3 style="color:var(--bad)">Najczęstsze błędy</h3><ul>${E.errors.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  <div class="card sec"><h3 style="color:var(--warn)">Wskazówka</h3><p style="margin:0">${esc(E.tip || 'Dodaj film z telefonu albo link, żeby mieć instrukcję pod ręką.')}</p>
  ${!E.time ? `<p class="muted small" style="margin:8px 0 0">Skok ciężaru: ${fmt(E.inc)} kg${E.db ? ' (na hantlę)' : ''}. Tempo: ok. 2 s w dół, kontrolowanie w górę.</p>` : ''}</div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:8px">Twój progres</h3>${chartFor(ex)}</div>`;
  animateFigures(app);
  mount3d(app);
  if (v) { const el = app.querySelector('video'); el.src = URL.createObjectURL(v); }
  $('#vfile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { await vid.put(ex, f); toast('Film zapisany w telefonie'); viewExercise(ex); }
    catch { toast('Nie udało się zapisać – za mało miejsca?'); }
  };
  const del = $('#vdel'); if (del) del.onclick = async () => { await vid.del(ex); viewExercise(ex); };
  $('#lsave').onclick = () => {
    const raw = $('#lnk').value.trim(); if (!raw) return toast('Wklej link');
    const url = findUrl(raw); if (!url) return toast('To nie wygląda na link');
    if (!ytParse(url) && !confirm('To nie jest link do YouTube – zapisać i tak (otworzy się w przeglądarce)?')) return;
    links[ex] = url; store.set('tr_links', links); toast('Film przypisany ✔'); viewExercise(ex);
  };
  const lc = $('#lchange'); if (lc) lc.onclick = () => { $('#lbox').style.display = 'flex'; $('#lnk').select(); };
  const lr = $('#lrm'); if (lr) lr.onclick = () => { if (confirm('Usunąć film z tego ćwiczenia?')) { delete links[ex]; store.set('tr_links', links); viewExercise(ex); } };
}

// ---------- Progres ----------
function seriesFor(ex) {
  const E = EXERCISES[ex];
  return exHistory(ex).reverse().map(h => {
    const a = analyse(h);
    const top = E.time ? Math.max(...a.done.map(s => s.r)) : a.w;
    const vol = a.done.reduce((s, x) => s + (x.w || 0) * (x.r || 0), 0);
    return { date: h.date, top, e1: E.time ? null : a.best, vol, max: h.max, sets: a.done };
  });
}
function countPRs() {
  let n = 0;
  for (const ex of Object.keys(EXERCISES)) {
    let best = 0; const E = EXERCISES[ex];
    for (const p of seriesFor(ex)) { const v = E.time ? p.top : p.e1; if (v > best) { if (best > 0) n++; best = v; } }
  }
  return n;
}
function lineSvg(pts, lines, goal) {
  const W = 600, H = 240, P = 48;
  const vals = pts.flatMap(p => lines.map(([k]) => p[k])).filter(v => v != null);
  if (goal != null) vals.push(goal);
  let lo = Math.min(...vals), hi = Math.max(...vals); if (hi - lo < 2) { hi += 2; lo -= 2; }
  const x = i => pts.length === 1 ? W / 2 : P + i * (W - P - 12) / (pts.length - 1);
  const y = v => H - 24 - (v - lo) / (hi - lo) * (H - 44);
  let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}">`;
  for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3; svg += `<line x1="${P}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#2c323b"/><text x="${P - 6}" y="${y(v) + 4}" fill="#9aa3ae" font-size="17" text-anchor="end">${Math.round(v * 10) / 10}</text>`; }
  if (goal != null) svg += `<line x1="${P}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" stroke="#fbbf24" stroke-dasharray="3 4"/><text x="${W - 4}" y="${y(goal) - 5}" fill="#fbbf24" font-size="17" text-anchor="end">cel ${fmt(goal)}</text>`;
  for (const [k, c, , dash] of lines) {
    const ps = pts.map((p, i) => [i, p[k]]).filter(([, v]) => v != null);
    svg += `<polyline fill="none" stroke="${c}" stroke-width="3" ${dash ? 'stroke-dasharray="6 5"' : ''} points="${ps.map(([i, v]) => `${x(i)},${y(v)}`).join(' ')}"/>`;
    svg += ps.map(([i, v]) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${c}"/>`).join('');
  }
  [0, pts.length - 1].filter((v, i, a) => a.indexOf(v) === i).forEach(i => svg += `<text x="${x(i)}" y="${H - 4}" fill="#9aa3ae" font-size="17" text-anchor="${i ? 'end' : 'start'}">${dateStr(pts[i].date)}</text>`);
  return svg + '</svg>';
}

function chartFor(ex) {
  const E = EXERCISES[ex]; const pts = seriesFor(ex);
  if (!pts.length) return '<p class="muted small" style="margin:0">Brak danych – zrób pierwszy trening z tym ćwiczeniem.</p>';
  const lines = [['top', '#c6f432', E.time ? 'Czas (s)' : 'Ciężar roboczy (kg)']];
  if (!E.time) lines.push(['e1', '#7cc4ff', 'Szac. max na 1 powt.', true]);
  const svg = lineSvg(pts, lines);
  const first = pts[0], last = pts.at(-1);
  const diff = last.top - first.top;
  return svg + `<div class="legend">${lines.map(([, c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>
    <p style="margin:10px 0 0">${pts.length} sesji · od startu: <b style="color:${diff >= 0 ? 'var(--ok)' : 'var(--bad)'}">${diff >= 0 ? '+' : ''}${fmt(diff)} ${E.time ? 's' : 'kg'}</b></p>
    <table style="margin-top:8px"><tr><th>Data</th><th>Serie</th>${E.time ? '' : '<th>1RM*</th>'}</tr>
    ${[...pts].reverse().slice(0, 8).map(p => `<tr><td>${dateStr(p.date)}</td><td>${p.sets.map(s => E.time ? s.r + 's' : fmt(s.w || 0) + '×' + s.r).join(', ')}</td>${E.time ? '' : `<td>${fmt(Math.round(p.e1 * 2) / 2)}</td>`}</tr>`).join('')}</table>
    ${E.time ? '' : '<p class="muted small" style="margin:6px 0 0">*1RM – szacowany maksymalny ciężar na 1 powtórzenie (wzór Epleya). Rośnie = jesteś silniejszy/a, nawet gdy zmienia się liczba powtórzeń.</p>'}`;
}

function viewProgress(sel) {
  setHead('Progres');
  if (!sessions.length) { app.innerHTML = '<div class="empty">📈<br>Tu pojawią się wykresy po pierwszym zapisanym treningu.</div>'; return; }
  const used = Object.keys(EXERCISES).filter(ex => exHistory(ex).length);
  sel = sel && used.includes(sel) ? sel : used[0];
  const sorted = [...sessions].sort((a, b) => b.date - a.date);
  const vol = s => s.items.reduce((a, it) => a + it.sets.reduce((b, x) => b + (x.w || 0) * (EXERCISES[it.ex].time ? 0 : x.r || 0), 0), 0);
  app.innerHTML = `<div class="card"><select id="sel">${used.map(ex => `<option value="${ex}" ${ex === sel ? 'selected' : ''}>${esc(EXERCISES[ex].name)}</option>`).join('')}</select>
    <div style="margin-top:12px">${chartFor(sel)}</div></div>
    <h2 style="font-size:17px;margin:18px 0 10px">Historia treningów</h2>
    ${sorted.map(s => { return `<div class="card row"><div class="grow"><b>${esc(dayLabel(s))}</b><div class="muted small">${new Date(s.date).toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'long' })}${s.minutes ? ' · ' + s.minutes + ' min' : ''} · objętość ${Math.round(vol(s)).toLocaleString('pl-PL')} kg</div></div><button class="link" data-del="${s.id}" style="color:var(--soft)">Usuń</button></div>`; }).join('')}`;
  $('#sel').onchange = e => viewProgress(e.target.value);
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (confirm('Usunąć ten trening z historii?')) { sessions = sessions.filter(s => s.id != b.dataset.del); saveSessions(); viewProgress(sel); } });
}

function viewSettings() {
  setHead('Ustawienia');
  app.innerHTML = `<div class="card"><h3 style="font-size:16px">Jak działają sugestie kg</h3>
    <ul class="small" style="padding-left:18px;margin:8px 0 0">
      <li>Zrobisz wszystkie serie z górną liczbą powtórzeń → <b>+ skok</b> (np. 2,5–5 kg, hantle +2 kg).</li>
      <li>Oznaczysz „Łatwo” → podwójny skok. „Ciężko” → ten sam ciężar.</li>
      <li>W zakresie (np. 12–15) → ten sam ciężar, aż zrobisz 15 w każdej serii.</li>
      <li>Nie wyjdzie 2 razy z rzędu → cofnięcie o ok. 10%.</li>
      <li>Lat pull down 4×6 i 3×12 są liczone osobno, ale z jednego wyniku aplikacja wyliczy start do drugiego.</li>
    </ul></div>
  <a class="btn wide" href="#/plan" style="margin-bottom:12px">📋 Plan treningowy – edytuj / wpisz własny</a>
  <div class="card"><h3 style="font-size:16px;margin-bottom:6px">Kopia zapasowa</h3>
    <p class="muted small" style="margin-top:0">Dane są tylko w tym telefonie. Zrób kopię co jakiś czas (zawiera treningi, profil i pomiary; filmy i zdjęcia zostają tylko w telefonie).</p>
    <div class="row"><button class="btn grow" id="exp">⬇ Eksportuj</button><label class="btn grow">⬆ Importuj<input type="file" accept=".json,application/json" id="imp" hidden></label></div></div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:6px">Instalacja na telefonie</h3>
    <p class="small muted" style="margin:0">Android (Chrome): menu ⋮ → „Dodaj do ekranu głównego” / „Zainstaluj aplikację”.<br>iPhone (Safari): Udostępnij → „Do ekranu początkowego”.<br>Po pierwszym otwarciu działa bez internetu.</p></div>
  <button class="btn danger wide" id="wipe">Usuń wszystkie dane</button>`;
  $('#exp').onclick = () => {
    const blob = new Blob([JSON.stringify({ v: 3, sessions, links, profile, meas, plan: ownPlan() ? PLAN : null, customEx }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `trening-${(profile.name || 'kopia').replace(/[^\p{L}\d]+/gu, '_')}-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };
  $('#imp').onchange = async e => {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      if (!Array.isArray(d.sessions)) throw 0;
      if (!confirm(`Zaimportować ${d.sessions.length} treningów? Obecna historia zostanie zastąpiona.`)) return;
      sessions = d.sessions; links = d.links || {}; profile = d.profile || profile; meas = d.meas || meas; saveSessions(); store.set('tr_links', links); store.set(K('profile'), profile); store.set(K('meas'), meas); if (d.customEx) store.set(K('customEx'), d.customEx); if (d.plan) store.set(K('plan'), d.plan); toast('Zaimportowano'); setTimeout(() => location.reload(), 800);
    } catch { toast('To nie jest plik kopii'); }
  };
  $('#wipe').onclick = () => { if (confirm('Usunąć całą historię? Tego nie da się cofnąć.')) { sessions = []; draft = null; saveSessions(); saveDraft(); toast('Wyczyszczono'); } };
}

// ---------- Profil i pomiary ----------
let profile = store.get(K('profile'), {});
let meas = store.get(K('meas'), []);
const saveMeas = () => store.set(K('meas'), meas);
const METRICS = [
  ['weight', 'Waga', 'kg', 'Rano, po toalecie, przed jedzeniem i piciem, w samej bieliźnie. Zawsze ta sama waga, postawiona w tym samym miejscu.'],
  ['waist', 'Talia', 'cm', 'Najwęższe miejsce tułowia (zwykle 2–3 cm nad pępkiem). Na spokojnym wydechu, bez wciągania brzucha.'],
  ['belly', 'Brzuch', 'cm', 'Dokładnie na wysokości pępka, na spokojnym wydechu.'],
  ['hips', 'Biodra / pośladki', 'cm', 'Najszersze miejsce pośladków, stopy złączone, centymetr poziomo.'],
  ['chest', 'Klatka / biust', 'cm', 'Na wysokości sutków (w staniku sportowym bez usztywnień), centymetr poziomo.'],
  ['under', 'Pod biustem', 'cm', 'Tuż pod biustem, tam gdzie pas stanika.'],
  ['thigh', 'Udo', 'cm', 'Najszersze miejsce uda, tuż pod pośladkiem. Zawsze ta sama noga, mięśnie rozluźnione.'],
  ['arm', 'Ramię', 'cm', 'W połowie między barkiem a łokciem, ręka luźno wzdłuż ciała.'],
  ['calf', 'Łydka', 'cm', 'Najszersze miejsce łydki, stojąc.'],
  ['fat', 'Tkanka tłuszczowa', '%', 'Opcjonalnie: z wagi z analizą składu ciała, zawsze o tej samej porze (rano), bo wynik mocno zależy od nawodnienia.']
];
const CIRC = ['waist', 'belly', 'hips', 'chest', 'under', 'thigh', 'arm', 'calf'];
const lastWith = k => [...meas].sort((a, b) => b.date - a.date).find(m => m[k] != null);
const firstWith = k => [...meas].sort((a, b) => a.date - b.date).find(m => m[k] != null);
const daysSince = t => t ? Math.floor((Date.now() - t) / 864e5) : Infinity;

function reminders() {
  const out = [];
  const w = lastWith('weight'), c = [...meas].sort((a, b) => b.date - a.date).find(m => CIRC.some(k => m[k] != null));
  const ph = [...meas].sort((a, b) => b.date - a.date).find(m => m.photos?.length);
  if (daysSince(w?.date) >= 7) out.push(`⚖️ <b>Czas na cotygodniowe ważenie</b><span class="muted small">${w ? `Ostatnio ${daysSince(w.date)} dni temu` : 'Dodaj pierwszy pomiar'} – rano, na czczo.</span>`);
  if (meas.length && daysSince(c?.date) >= 14) out.push(`📏 <b>Czas zmierzyć obwody</b><span class="muted small">Co 2 tygodnie${c ? ` · ostatnio ${daysSince(c.date)} dni temu` : ''}.</span>`);
  if (meas.length && daysSince(ph?.date) >= 28) out.push(`📸 <b>Zdjęcie sylwetki</b><span class="muted small">Raz w miesiącu – widać na nim więcej niż na wadze.</span>`);
  return out;
}

function viewProfile() {
  setHead('Profil');
  const P = profile;
  const w = lastWith('weight'), w0 = firstWith('weight');
  const hM = P.height ? P.height / 100 : null;
  const bmi = w && hM ? w.weight / (hM * hM) : null;
  const waist = lastWith('waist');
  const whtr = waist && P.height ? waist.waist / P.height : null;
  const age = P.birth ? new Date().getFullYear() - P.birth : null;
  const sorted = [...meas].sort((a, b) => b.date - a.date);
  const used = METRICS.filter(([k]) => meas.some(m => m[k] != null));
  const sel = profile._chart && used.some(([k]) => k === profile._chart) ? profile._chart : used[0]?.[0];
  app.innerHTML = `
  <div class="card"><div class="row"><div class="avatar">${esc((P.name || '?')[0].toUpperCase())}</div>
    <div class="grow"><h2 style="font-size:20px">${esc(P.name || 'Twój profil')}</h2><div class="muted small">${[age ? age + ' lat' : '', P.height ? P.height + ' cm' : '', P.goal || ''].filter(Boolean).join(' · ') || 'Uzupełnij dane poniżej'}</div></div></div>
    <div class="stats" style="margin:14px 0 0">
      <div class="stat"><b>${w ? fmt(w.weight) : '–'}</b><span>waga (kg)</span></div>
      <div class="stat"><b style="color:${w && w0 && w !== w0 ? (w.weight - w0.weight <= 0 ? 'var(--ok)' : 'var(--warn)') : 'inherit'}">${w && w0 && w !== w0 ? (w.weight - w0.weight > 0 ? '+' : '') + fmt(Math.round((w.weight - w0.weight) * 10) / 10) : '–'}</b><span>od startu (kg)</span></div>
      <div class="stat"><b>${bmi ? fmt(Math.round(bmi * 10) / 10) : '–'}</b><span>BMI</span></div>
    </div>
    ${P.goalWeight && w ? `<p class="small" style="margin:10px 0 0">🎯 Do celu ${fmt(P.goalWeight)} kg: <b>${fmt(Math.abs(Math.round((w.weight - P.goalWeight) * 10) / 10))} kg</b></p>` : ''}
    ${whtr ? `<p class="small" style="margin:6px 0 0">Talia / wzrost: <b>${fmt(Math.round(whtr * 100) / 100)}</b> <span class="muted">${whtr < 0.5 ? '(poniżej 0,5 – zdrowy zakres)' : '(cel: poniżej 0,5)'}</span></p>` : ''}
  </div>
  <a class="btn pri wide" href="#/measure">＋ Dodaj pomiar</a>
  <div style="height:12px"></div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:4px">👥 Osoby na tym telefonie</h3>
    <p class="muted small" style="margin:0 0 10px">Każda osoba ma własne treningi, ciężary, profil i pomiary.</p>
    ${users.map(u => `<div class="row person"><div class="avatar sm">${esc((u.name || '?')[0].toUpperCase())}</div><b class="grow">${esc(u.name || 'Bez imienia')}${u.id === cur ? ' <span class="chip">teraz</span>' : ''}</b>
      ${u.id === cur ? '' : `<button class="btn" data-sw="${u.id}">Przełącz</button><button class="link" data-rmu="${u.id}" style="color:var(--soft)">Usuń</button>`}</div>`).join('')}
    <button class="btn wide" id="addUser" style="margin-top:8px">＋ Dodaj osobę</button></div>
  <div style="height:12px"></div>
  ${reminders().map(r => `<a class="card remind" href="#/measure">${r}</a>`).join('')}
  ${used.length ? `<div class="card"><select id="msel">${used.map(([k, l, u]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${l} (${u})</option>`).join('')}</select>
    <div style="margin-top:12px">${measChart(sel)}</div></div>` : ''}
  ${sorted.length ? `<h2 style="font-size:17px;margin:18px 0 10px">Historia pomiarów</h2>
    ${sorted.map(m => `<div class="card"><div class="row"><b class="grow">${new Date(m.date).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })}</b>
      <a class="link" href="#/measure/${m.id}">Edytuj</a></div>
      <div class="mgrid">${METRICS.filter(([k]) => m[k] != null).map(([k, l, u]) => `<span><small>${l}</small>${fmt(m[k])} ${u}</span>`).join('')}</div>
      ${m.photos?.length ? `<div class="phs" data-ph="${m.photos.join(',')}"></div>` : ''}${m.note ? `<p class="muted small" style="margin:6px 0 0">${esc(m.note)}</p>` : ''}</div>`).join('')}` : ''}
  <div class="card"><h3 style="font-size:16px;margin-bottom:10px">Twoje dane</h3>
    <label class="fld">Imię<input class="txt" data-p="name" value="${esc(P.name || '')}"></label>
    <div class="row"><label class="fld grow">Wzrost (cm)<input class="txt" inputmode="decimal" data-p="height" data-num value="${P.height ?? ''}"></label>
    <label class="fld grow">Rok urodzenia<input class="txt" inputmode="numeric" data-p="birth" data-num value="${P.birth ?? ''}"></label></div>
    <div class="row"><label class="fld grow">Cel<select data-p="goal">${['', 'Redukcja tkanki tłuszczowej', 'Budowa mięśni', 'Rekompozycja sylwetki', 'Siła', 'Utrzymanie formy'].map(g => `<option ${P.goal === g ? 'selected' : ''} value="${g}">${g || '– wybierz –'}</option>`).join('')}</select></label>
    <label class="fld grow">Waga docelowa (kg)<input class="txt" inputmode="decimal" data-p="goalWeight" data-num value="${P.goalWeight ?? ''}"></label></div>
    <label class="fld">Notatki (kontuzje, zalecenia trenera…)<textarea class="txt" rows="3" data-p="notes">${esc(P.notes || '')}</textarea></label>
  </div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:6px">Jak często się mierzyć</h3>
    <ul class="small" style="padding-left:18px;margin:0">
      <li><b>Waga – raz w tygodniu</b>, zawsze ten sam dzień, rano na czczo. Waga skacze z dnia na dzień nawet o 1–2 kg (woda, jedzenie, cykl), więc patrz na trend z kilku tygodni, nie na jeden wynik.</li>
      <li><b>Obwody – co 2 tygodnie</b>, rano, tym samym centymetrem. Przy treningu siłowym obwody często mówią więcej niż waga (mięśnie rosną, tłuszcz spada).</li>
      <li><b>Zdjęcia – raz w miesiącu</b>: przód, bok, tył, to samo światło, strój i miejsce.</li>
      <li>Jeśli miesiączkujesz, porównuj pomiary z tej samej fazy cyklu – przed okresem woda potrafi dodać 1–2 kg.</li>
    </ul></div>`;
  app.querySelectorAll('[data-p]').forEach(el => el.onchange = () => {
    const v = el.hasAttribute('data-num') ? num(el.value) : el.value.trim();
    if (v === '' || v == null) delete profile[el.dataset.p]; else profile[el.dataset.p] = v;
    store.set(K('profile'), profile);
    if (el.dataset.p === 'name') { users = users.map(u => u.id === cur ? { ...u, name: profile.name } : u); store.set('tr_users', users); }
    viewProfile();
  });
  app.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => switchUser(b.dataset.sw));
  app.querySelectorAll('[data-rmu]').forEach(b => b.onclick = () => {
    const u = users.find(x => x.id === b.dataset.rmu);
    if (!confirm(`Usunąć osobę „${u.name || 'Bez imienia'}” i wszystkie jej treningi oraz pomiary? Tego nie da się cofnąć.`)) return;
    const pre = u.id === 'u1' ? 'tr_' : `tr_${u.id}_`;
    ['sessions', 'draft', 'profile', 'meas'].forEach(k => localStorage.removeItem(pre + k));
    users = users.filter(x => x.id !== u.id); store.set('tr_users', users); viewProfile();
  });
  $('#addUser').onclick = () => {
    const name = (prompt('Imię nowej osoby:') || '').trim(); if (!name) return;
    const id = 'u' + Date.now().toString(36);
    users.push({ id, name }); store.set('tr_users', users);
    localStorage.setItem(`tr_${id}_profile`, JSON.stringify({ name }));
    switchUser(id);
  };
  const ms = $('#msel'); if (ms) ms.onchange = () => { profile._chart = ms.value; store.set(K('profile'), profile); viewProfile(); };
  app.querySelectorAll('.phs').forEach(async box => {
    for (const id of box.dataset.ph.split(',')) { const b = await photos.get(id); if (b) { const img = new Image(); img.src = URL.createObjectURL(b); box.append(img); } }
  });
}

function measChart(k) {
  const M = METRICS.find(m => m[0] === k);
  const pts = [...meas].filter(m => m[k] != null).sort((a, b) => a.date - b.date).map(m => ({ date: m.date, v: m[k] }));
  if (!pts.length) return '';
  const diff = pts.at(-1).v - pts[0].v;
  return lineSvg(pts, [['v', '#c6f432', M[1]]], k === 'weight' ? profile.goalWeight : null) +
    `<p style="margin:10px 0 0">${pts.length} pomiarów · zmiana: <b>${diff > 0 ? '+' : ''}${fmt(Math.round(diff * 10) / 10)} ${M[2]}</b></p>`;
}

async function viewMeasure(id) {
  const m = id ? meas.find(x => String(x.id) === id) : null;
  if (id && !m) return location.hash = '#/profile';
  setHead(m ? 'Edytuj pomiar' : 'Nowy pomiar', '#/profile');
  const prev = k => lastWith(k);
  const today = new Date(); const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  let ph = [...(m?.photos || [])];
  app.innerHTML = `<div class="card"><label class="fld">Data<input class="txt" type="date" id="mdate" value="${iso(m ? new Date(m.date) : today)}"></label>
    <p class="muted small" style="margin:0">Wpisz tylko to, co mierzysz dziś – reszta może zostać pusta.</p></div>
    ${METRICS.map(([k, l, u, how]) => `<div class="card mrow"><div class="row"><label class="grow" for="m_${k}"><b>${l}</b> <span class="muted small">${u}</span>${!m && prev(k) ? `<div class="muted small">ostatnio: ${fmt(prev(k)[k])} ${u}</div>` : ''}</label>
      <input class="txt num" id="m_${k}" inputmode="decimal" value="${m?.[k] ?? ''}" placeholder="${u}"></div>
      <details><summary>Jak mierzyć?</summary><p class="small muted" style="margin:6px 0 0">${how}</p></details></div>`).join('')}
    <div class="card"><b>📸 Zdjęcia sylwetki</b><p class="muted small" style="margin:4px 0 8px">Zostają tylko w telefonie.</p>
      <div class="phs" id="phs"></div>
      <label class="btn wide" style="margin-top:8px">＋ Dodaj zdjęcie<input type="file" accept="image/*" multiple id="phin" hidden></label></div>
    <div class="card"><label class="fld">Notatka<textarea class="txt" rows="2" id="mnote" placeholder="np. dzień cyklu, samopoczucie">${esc(m?.note || '')}</textarea></label></div>
    <button class="btn pri wide" id="msave">Zapisz pomiar</button>
    ${m ? '<div style="height:10px"></div><button class="btn danger wide" id="mdel">Usuń pomiar</button>' : ''}`;
  const drawPh = async () => {
    const box = $('#phs'); box.innerHTML = '';
    for (const pid of ph) { const b = await photos.get(pid); if (!b) continue; const w = document.createElement('div'); w.className = 'phw'; const img = new Image(); img.src = URL.createObjectURL(b); const x = document.createElement('button'); x.textContent = '✕'; x.onclick = () => { ph = ph.filter(p => p !== pid); drawPh(); }; w.append(img, x); box.append(w); }
  };
  drawPh();
  $('#phin').onchange = async e => {
    for (const f of e.target.files) { const pid = 'p' + Date.now() + Math.random().toString(36).slice(2, 6); try { await photos.put(pid, f); ph.push(pid); } catch { toast('Za mało miejsca na zdjęcie'); } }
    drawPh();
  };
  $('#msave').onclick = () => {
    const rec = { id: m?.id || Date.now(), date: new Date($('#mdate').value + 'T08:00').getTime() || Date.now() };
    for (const [k] of METRICS) { const v = num($('#m_' + k).value); if (v != null && v > 0) rec[k] = v; }
    if (ph.length) rec.photos = ph;
    const note = $('#mnote').value.trim(); if (note) rec.note = note;
    if (!METRICS.some(([k]) => rec[k] != null) && !ph.length) return toast('Wpisz przynajmniej jeden pomiar');
    (m?.photos || []).filter(p => !ph.includes(p)).forEach(p => photos.del(p));
    meas = meas.filter(x => x.id !== rec.id); meas.push(rec); saveMeas();
    toast('Pomiar zapisany'); location.hash = '#/profile';
  };
  if (m) $('#mdel').onclick = () => { if (confirm('Usunąć ten pomiar?')) { (m.photos || []).forEach(p => photos.del(p)); meas = meas.filter(x => x.id !== m.id); saveMeas(); location.hash = '#/profile'; } };
}

function switchUser(id) {
  localStorage.setItem('tr_cur', id); location.hash = '#/'; location.reload();
}

// ---------- Edytor planu ----------
const savePlan = () => store.set(K('plan'), PLAN);
const exOptions = sel => {
  const all = Object.entries(EXERCISES).sort((a, b) => a[1].name.localeCompare(b[1].name, 'pl'));
  const own = all.filter(([id]) => customEx[id]), lib = all.filter(([id]) => !customEx[id]);
  const o = ([id, E]) => `<option value="${id}" ${id === sel ? 'selected' : ''}>${esc(E.name)}</option>`;
  return (own.length ? `<optgroup label="★ Moje ćwiczenia">${own.map(o).join('')}</optgroup>` : '') + `<optgroup label="Biblioteka">${lib.map(o).join('')}</optgroup>`;
};

function viewPlan() {
  setHead('Plan treningowy', '#/');
  if (!ownPlan()) {
    app.innerHTML = `<div class="card"><h2 style="font-size:19px">Teraz: plan od trenera</h2>
      <p class="muted">Możesz wpisać własny plan – np. od swojego trenera. Historia treningów i ciężary zostają.</p>
      <button class="btn pri wide" id="copyPlan">✏️ Edytuj, zaczynając od planu trenera</button><div style="height:8px"></div>
      <button class="btn wide" id="emptyPlan">📄 Zacznij od pustego planu</button></div>
      <div class="card small muted">W planie wybierasz ćwiczenia z biblioteki (${Object.keys(EXERCISES).length} ćwiczeń z ilustracjami i instrukcją) albo dopisujesz własne. Dla każdego ustawiasz liczbę serii i powtórzeń.</div>`;
    $('#copyPlan').onclick = () => { PLAN = JSON.parse(JSON.stringify(TRAINER_PLAN)); savePlan(); viewPlan(); };
    $('#emptyPlan').onclick = () => { PLAN = [{ id: 'c' + Date.now(), name: 'Dzień 1', title: '', items: [] }]; savePlan(); viewPlan(); };
    return;
  }
  app.innerHTML = `<p class="muted small" style="margin-top:0">Zmiany zapisują się od razu.</p>` + PLAN.map((d, di) => `<section class="card pday" data-d="${di}">
    <div class="row"><input class="txt" data-f="name" value="${esc(d.name)}" placeholder="Nazwa, np. Dzień 1" style="font-weight:800">
      <button class="iconb" data-dmove="-1" ${di ? '' : 'disabled'}>↑</button><button class="iconb" data-dmove="1" ${di < PLAN.length - 1 ? '' : 'disabled'}>↓</button><button class="iconb del" data-ddel>✕</button></div>
    <input class="txt" data-f="title" value="${esc(d.title || '')}" placeholder="Opis, np. Dół – pośladki" style="margin-top:6px">
    ${d.items.map((it, ii) => { const E = EXERCISES[it.ex] || {}; return `<div class="pitem" data-i="${ii}">
      <div class="row"><span class="thumb sm">${figureSvg(it.ex, 1)}</span><select data-k="ex" class="grow">${exOptions(it.ex)}</select></div>
      <div class="pnums"><label>Serie<input class="txt" inputmode="numeric" data-k="sets" value="${it.sets}"></label>
        <label>${E.time ? 'Sekundy od' : 'Powt. od'}<input class="txt" inputmode="numeric" data-k="min" value="${it.min}"></label>
        <label>do<input class="txt" inputmode="numeric" data-k="max" value="${it.max}"></label></div>
      <div class="row" style="margin-top:6px"><input class="txt grow" data-k="note" value="${esc(it.note || '')}" placeholder="Uwaga, np. na nogę, pauza 1 s">
        <button class="iconb" data-move="-1" ${ii ? '' : 'disabled'}>↑</button><button class="iconb" data-move="1" ${ii < d.items.length - 1 ? '' : 'disabled'}>↓</button><button class="iconb del" data-del>✕</button></div>
    </div>`; }).join('')}
    <button class="btn wide" data-add style="margin-top:10px">＋ Dodaj ćwiczenie</button>
  </section>`).join('') + `
  <button class="btn pri wide" id="addDay">＋ Dodaj dzień treningowy</button><div style="height:8px"></div>
  <a class="btn wide" href="#/newex">★ Dopisz własne ćwiczenie (spoza listy)</a>
  ${Object.keys(customEx).length ? `<div class="card" style="margin-top:12px"><b>★ Moje ćwiczenia</b>${Object.entries(customEx).map(([id, E]) => `<div class="row person"><span class="grow">${esc(E.name)}</span><a class="link" href="#/newex/${id}">Edytuj</a></div>`).join('')}</div>` : ''}
  <div style="height:16px"></div><button class="btn danger wide" id="resetPlan">↺ Wróć do planu od trenera</button>`;

  app.querySelectorAll('.pday').forEach(sec => {
    const d = PLAN[+sec.dataset.d];
    sec.querySelectorAll('[data-f]').forEach(inp => inp.oninput = () => { d[inp.dataset.f] = inp.value; savePlan(); });
    sec.querySelectorAll('.pitem').forEach(row => {
      const it = d.items[+row.dataset.i];
      row.querySelectorAll('[data-k]').forEach(el => el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => {
        const k = el.dataset.k;
        if (k === 'ex' || k === 'note') it[k] = el.value;
        else { const n = Math.max(1, Math.round(num(el.value) || 0)); if (!num(el.value)) return; it[k] = n; if (k === 'min' && it.max < n) it.max = n; if (k === 'max' && it.min > n) it.min = n; }
        savePlan(); if (k === 'ex') viewPlan();
      });
      row.querySelectorAll('[data-move]').forEach(b => b.onclick = () => { const i = +row.dataset.i, j = i + +b.dataset.move; [d.items[i], d.items[j]] = [d.items[j], d.items[i]]; savePlan(); viewPlan(); });
      row.querySelector('[data-del]').onclick = () => { d.items.splice(+row.dataset.i, 1); savePlan(); viewPlan(); };
    });
    sec.querySelector('[data-add]').onclick = () => { d.items.push({ ex: 'goblet_squat', sets: 3, min: 10, max: 12, note: '' }); savePlan(); viewPlan(); };
    sec.querySelectorAll('[data-dmove]').forEach(b => b.onclick = () => { const i = +sec.dataset.d, j = i + +b.dataset.dmove; [PLAN[i], PLAN[j]] = [PLAN[j], PLAN[i]]; savePlan(); viewPlan(); });
    sec.querySelector('[data-ddel]').onclick = () => { if (confirm(`Usunąć „${d.name}” z planu? Historia treningów zostaje.`)) { PLAN.splice(+sec.dataset.d, 1); if (draft?.day === d.id) { draft = null; saveDraft(); } savePlan(); viewPlan(); } };
  });
  $('#addDay').onclick = () => { PLAN.push({ id: 'c' + Date.now(), name: `Dzień ${PLAN.length + 1}`, title: '', items: [] }); savePlan(); viewPlan(); };
  $('#resetPlan').onclick = () => { if (confirm('Wrócić do planu od trenera? Twój własny plan zostanie usunięty (historia treningów zostaje).')) { localStorage.removeItem(K('plan')); PLAN = TRAINER_PLAN; if (draft && !PLAN.some(x => x.id === draft.day)) { draft = null; saveDraft(); } viewPlan(); } };
}

function viewNewEx(id) {
  const E = id ? customEx[id] : null;
  setHead(E ? 'Edytuj ćwiczenie' : 'Własne ćwiczenie', '#/plan');
  const type = E ? (E.time ? 'time' : E.db ? 'db' : E.bw ? 'bw' : 'kg') : 'kg';
  app.innerHTML = `<div class="card">
    <label class="fld">Nazwa ćwiczenia *<input class="txt" id="xn" value="${esc(E?.name || '')}" placeholder="np. Wykroki chodzone"></label>
    <label class="fld">Mięśnie<input class="txt" id="xm" value="${esc(E?.muscles || '')}" placeholder="np. Pośladki, uda"></label>
    <div class="row"><label class="fld grow">Rodzaj<select id="xt">${[['kg', 'Sztanga / maszyna (kg)'], ['db', 'Hantle (kg jednej hantli)'], ['bw', 'Masa ciała (+ obciążenie)'], ['time', 'Na czas (sekundy)']].map(([v, l]) => `<option value="${v}" ${v === type ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="fld" style="width:120px">Skok kg<select id="xi">${[1, 2, 2.5, 5, 10].map(v => `<option ${v === (E?.inc ?? 2.5) ? 'selected' : ''}>${String(v).replace('.', ',')}</option>`).join('')}</select></label></div>
    <label class="fld">Jak wykonać (każdy krok w nowej linii)<textarea class="txt" rows="5" id="xs">${esc((E?.steps || []).join('\n'))}</textarea></label>
    <label class="fld">Na co uważać (każdy punkt w nowej linii)<textarea class="txt" rows="3" id="xe">${esc((E?.errors || []).join('\n'))}</textarea></label>
    <label class="fld">Wskazówka<input class="txt" id="xp" value="${esc(E?.tip || '')}"></label>
    <p class="muted small" style="margin:0">Po zapisaniu możesz dodać do niego film z telefonu (ekran ćwiczenia → „Dodaj film”).</p></div>
    <button class="btn pri wide" id="xsave">Zapisz ćwiczenie</button>
    ${E ? '<div style="height:8px"></div><button class="btn danger wide" id="xdel">Usuń ćwiczenie</button>' : ''}`;
  const lines = v => v.split('\n').map(x => x.trim()).filter(Boolean);
  $('#xsave').onclick = () => {
    const name = $('#xn').value.trim(); if (!name) return toast('Wpisz nazwę');
    const t = $('#xt').value, nid = id || 'x' + Date.now().toString(36);
    customEx[nid] = { name, en: name, muscles: $('#xm').value.trim() || '—', inc: num($('#xi').value) || 2.5, db: t === 'db', bw: t === 'bw', time: t === 'time', setup: [], steps: lines($('#xs').value), errors: lines($('#xe').value), tip: $('#xp').value.trim(), custom: true };
    EXERCISES[nid] = customEx[nid]; store.set(K('customEx'), customEx);
    toast('Zapisano'); location.hash = '#/plan';
  };
  if (E) $('#xdel').onclick = () => {
    if (PLAN.some(d => d.items.some(i => i.ex === id))) return toast('Najpierw usuń je z planu');
    if (!confirm('Usunąć to ćwiczenie?')) return;
    delete customEx[id]; store.set(K('customEx'), customEx); location.hash = '#/plan';
  };
}

// Udostępnianie z YouTube → przypisanie filmu do ćwiczenia
function viewShare() {
  setHead('Przypisz film', '#/');
  const url = sessionStorage.getItem('tr_shared');
  if (!url) return location.hash = '#/';
  const y = ytParse(url);
  const inPlan = [...new Set(PLAN.flatMap(d => d.items.map(i => i.ex)))].filter(ex => EXERCISES[ex]);
  const rest = Object.keys(EXERCISES).filter(ex => !inPlan.includes(ex)).sort((a, b) => EXERCISES[a].name.localeCompare(EXERCISES[b].name, 'pl'));
  const row = ex => `<button class="card row pick" data-ex="${ex}"><span class="thumb sm">${figureSvg(ex, 1)}</span><span class="grow" style="text-align:left"><b>${esc(EXERCISES[ex].name)}</b>${links[ex] ? '<div class="muted small">ma już film – zostanie zastąpiony</div>' : ''}</span>›</button>`;
  app.innerHTML = `<div class="card">${y ? `<img src="https://i.ytimg.com/vi/${y.id}/mqdefault.jpg" alt="" style="width:100%;border-radius:10px;margin-bottom:8px" onerror="this.remove()">` : ''}
    <b>Do którego ćwiczenia przypisać ten film?</b><div class="muted small" style="word-break:break-all">${esc(url)}</div></div>
    <h2 style="font-size:16px;margin:4px 0 8px">Z Twojego planu</h2>${inPlan.map(row).join('')}
    <details><summary style="font-size:15px;margin:10px 0">Pozostałe ćwiczenia (${rest.length})</summary>${rest.map(row).join('')}</details>`;
  app.querySelectorAll('.pick').forEach(b => b.onclick = () => {
    links[b.dataset.ex] = url; store.set('tr_links', links); sessionStorage.removeItem('tr_shared');
    toast('Film przypisany ✔'); location.hash = '#/ex/' + b.dataset.ex;
  });
}
{
  const sp = new URLSearchParams(location.search);
  const shared = findUrl(sp.get('url')) || findUrl(sp.get('text')) || findUrl(sp.get('title'));
  if (shared) { sessionStorage.setItem('tr_shared', shared); window.history.replaceState(null, '', location.pathname + '#/share'); }
  else if (sp.toString()) window.history.replaceState(null, '', location.pathname + location.hash);
}

// ---------- Router ----------
// Ekran nie gaśnie w trakcie treningu (Android/Chrome)
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.onrelease = () => wakeLock = null; }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(!!draft); });

function route() {
  const [, a, b] = location.hash.split('/');
  window.scrollTo(0, 0);
  drop3d();
  if (a === 'day') viewDay(b);
  else if (a === 'ex') viewExercise(b);
  else if (a === 'progress') viewProgress();
  else if (a === 'settings') viewSettings();
  else if (a === 'profile') viewProfile();
  else if (a === 'plan') viewPlan();
  else if (a === 'share') viewShare();
  else if (a === 'newex') viewNewEx(b);
  else if (a === 'measure') viewMeasure(b);
  else viewHome();
  keepAwake(!!draft);
}
addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
