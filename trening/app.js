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
let sessions = store.get('tr_sessions', []);
let draft = store.get('tr_draft', null);
let links = store.get('tr_links', {});
const saveSessions = () => store.set('tr_sessions', sessions);
const saveDraft = () => store.set('tr_draft', draft);

// Wideo w IndexedDB (działa offline)
const idb = new Promise((res, rej) => {
  const r = indexedDB.open('tr_videos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('v');
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const vid = {
  async get(k) { const db = await idb; return new Promise(r => { const q = db.transaction('v').objectStore('v').get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); },
  async put(k, v) { const db = await idb; return new Promise((r, j) => { const t = db.transaction('v', 'readwrite'); t.objectStore('v').put(v, k); t.oncomplete = r; t.onerror = () => j(t.error); }); },
  async del(k) { const db = await idb; return new Promise(r => { const t = db.transaction('v', 'readwrite'); t.objectStore('v').delete(k); t.oncomplete = r; }); }
};

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 2200);
}

// ---------- Sugestie ciężaru ----------
const roundTo = (x, inc) => Math.max(0, Math.round(x / inc) * inc);

function history(ex, max) {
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
  const h = history(item.ex, item.max);
  if (E.time) {
    if (!h.length) return { val: item.max, kind: 'new', msg: `Cel: ${item.max} s na serię.` };
    const a = analyse(h[0]); const t = h[0].t ?? item.max;
    if (a.top && h[0].feel !== 'hard') return { val: t + 5, kind: 'up', msg: `Ostatnio wszystkie serie po ${t} s – wydłuż do ${t + 5} s.` };
    return { val: t, kind: 'same', msg: `Utrzymaj ${t} s, aż wszystkie serie będą pewne.` };
  }
  const inc = E.inc;
  if (!h.length) {
    const other = history(item.ex).filter(x => x.max !== item.max);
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

function lastLine(item) {
  const h = history(item.ex, item.max)[0]; if (!h) return '';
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
  const tab = location.hash.startsWith('#/progress') ? 'progress' : location.hash.startsWith('#/settings') ? 'settings' : 'home';
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
}

function nextDayId() {
  const last = [...sessions].sort((a, b) => b.date - a.date)[0];
  if (!last) return 'd1';
  const i = PLAN.findIndex(d => d.id === last.day);
  return PLAN[(i + 1) % PLAN.length].id;
}

function viewHome() {
  setHead('Mój Trening');
  const nxt = nextDayId();
  const weekAgo = Date.now() - 7 * 864e5;
  const thisWeek = sessions.filter(s => s.date > weekAgo).length;
  const prs = countPRs();
  let html = `<div class="stats">
    <div class="stat"><b>${sessions.length}</b><span>treningów</span></div>
    <div class="stat"><b>${thisWeek}/4</b><span>w tym tygodniu</span></div>
    <div class="stat"><b>${prs}</b><span>rekordów</span></div></div>`;
  if (draft) {
    const d = PLAN.find(x => x.id === draft.day);
    html += `<a class="card day" href="#/day/${d.id}" style="border-color:var(--acc)"><span class="tag">W TRAKCIE</span><h2>${d.name}: ${d.title}</h2><p class="muted small" style="margin:6px 0 0">Kontynuuj rozpoczęty trening</p></a>`;
  }
  for (const d of PLAN) {
    const last = sessions.filter(s => s.day === d.id).sort((a, b) => b.date - a.date)[0];
    html += `<a class="card day" href="#/day/${d.id}">${d.id === nxt && !draft ? '<span class="tag">NASTĘPNY</span>' : ''}
      <h2>${d.name}</h2><div class="muted" style="font-weight:700">${d.title}</div>
      <ol>${d.items.map(i => `<li>${esc(EXERCISES[i.ex].name)} – ${i.sets}×${i.min === i.max ? i.max : i.min + '–' + i.max}${EXERCISES[i.ex].time ? ' s' : ''}</li>`).join('')}</ol>
      <p class="muted small" style="margin:8px 0 0">${last ? 'Ostatnio: ' + dateStr(last.date) : 'Jeszcze nie robiony'}</p></a>`;
  }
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
      d.items.map(i => `<a class="card row" href="#/ex/${i.ex}" style="text-decoration:none"><div class="grow"><b>${esc(EXERCISES[i.ex].name)}</b><div class="muted small">${i.sets}×${i.min === i.max ? i.max : i.min + '–' + i.max}${EXERCISES[i.ex].time ? ' s' : ''}${i.note ? ' · ' + esc(i.note) : ''}</div></div><span class="link">Jak? ›</span></a>`).join('');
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
      <div class="row"><h3 class="grow">${i + 1}. ${esc(E.name)}</h3><a class="link" href="#/ex/${it.ex}">Jak? ▶</a></div>
      <div class="meta"><span class="chip">${it.plannedSets} × ${it.min === it.max ? it.max : it.min + '–' + it.max}${E.time ? ' s' : ' powt.'}</span>${it.note ? `<span class="chip">${esc(it.note)}</span>` : ''}<span class="chip">${esc(E.muscles)}</span></div>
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
    const s = { id: Date.now(), day: draft.day, date: Date.now(), minutes: Math.round((Date.now() - draft.start) / 60000), items: draft.items.map(x => ({ ...x, sets: x.sets.filter(y => y.done) })) };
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
  app.innerHTML = `<div class="card">
    <div class="chip" style="display:inline-block;margin-bottom:10px">${esc(E.muscles)}</div>
    <div id="vbox">${v ? '<video class="video" controls playsinline loop></video>' : '<p class="muted small" style="margin-top:0">Brak zapisanego filmu. Dodaj nagranie (np. od trenera albo pobrane) – będzie działać bez internetu.</p>'}</div>
    <div class="row" style="flex-wrap:wrap;margin-top:10px">
      <label class="btn grow">📹 ${v ? 'Zmień' : 'Dodaj'} film z telefonu<input type="file" accept="video/*" id="vfile" hidden></label>
      ${v ? '<button class="btn danger" id="vdel">Usuń</button>' : ''}
    </div>
    <div class="row" style="flex-wrap:wrap;margin-top:8px">
      ${links[ex] ? `<a class="btn grow" href="${esc(links[ex])}" target="_blank" rel="noopener">▶ Mój link</a>` : ''}
      <a class="btn grow" href="${yt}" target="_blank" rel="noopener">▶ Instrukcje na YouTube</a>
    </div>
    <p class="muted small" style="margin:6px 0 0">YouTube i linki wymagają internetu. Film dodany z telefonu działa offline.</p>
    <div class="row" style="margin-top:10px"><input class="txt" id="lnk" placeholder="Wklej własny link do filmu" value="${esc(links[ex] || '')}"><button class="btn" id="lsave">Zapisz</button></div>
  </div>
  <div class="card sec"><h3>Ustawienie</h3><ol>${E.setup.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
  <div class="card sec"><h3>Wykonanie</h3><ol>${E.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
  <div class="card sec"><h3 style="color:var(--bad)">Najczęstsze błędy</h3><ul>${E.errors.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="card sec"><h3 style="color:var(--warn)">Wskazówka</h3><p style="margin:0">${esc(E.tip)}</p>
  ${!E.time ? `<p class="muted small" style="margin:8px 0 0">Skok ciężaru: ${fmt(E.inc)} kg${E.db ? ' (na hantlę)' : ''}. Tempo: ok. 2 s w dół, kontrolowanie w górę.</p>` : ''}</div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:8px">Twój progres</h3>${chartFor(ex)}</div>`;
  if (v) { const el = app.querySelector('video'); el.src = URL.createObjectURL(v); }
  $('#vfile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { await vid.put(ex, f); toast('Film zapisany w telefonie'); viewExercise(ex); }
    catch { toast('Nie udało się zapisać – za mało miejsca?'); }
  };
  const del = $('#vdel'); if (del) del.onclick = async () => { await vid.del(ex); viewExercise(ex); };
  $('#lsave').onclick = () => { const val = $('#lnk').value.trim(); if (val && !/^https?:\/\//i.test(val)) return toast('Link musi zaczynać się od https://'); if (val) links[ex] = val; else delete links[ex]; store.set('tr_links', links); toast('Zapisano'); viewExercise(ex); };
}

// ---------- Progres ----------
function seriesFor(ex) {
  const E = EXERCISES[ex];
  return history(ex).reverse().map(h => {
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
function chartFor(ex) {
  const E = EXERCISES[ex]; const pts = seriesFor(ex);
  if (!pts.length) return '<p class="muted small" style="margin:0">Brak danych – zrób pierwszy trening z tym ćwiczeniem.</p>';
  const W = 600, H = 220, P = 34;
  const lines = [['top', '#c6f432', E.time ? 'Czas (s)' : 'Ciężar roboczy (kg)']];
  if (!E.time) lines.push(['e1', '#7cc4ff', 'Szac. max na 1 powt.']);
  const vals = pts.flatMap(p => lines.map(([k]) => p[k]));
  let lo = Math.min(...vals), hi = Math.max(...vals); if (hi === lo) { hi += 5; lo = Math.max(0, lo - 5); }
  const x = i => pts.length === 1 ? W / 2 : P + i * (W - P - 12) / (pts.length - 1);
  const y = v => H - 24 - (v - lo) / (hi - lo) * (H - 44);
  let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}">`;
  for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3; svg += `<line x1="${P}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#2c323b"/><text x="${P - 6}" y="${y(v) + 4}" fill="#9aa3ae" font-size="12" text-anchor="end">${Math.round(v)}</text>`; }
  for (const [k, c] of lines) {
    svg += `<polyline fill="none" stroke="${c}" stroke-width="3" ${k === 'e1' ? 'stroke-dasharray="6 5"' : ''} points="${pts.map((p, i) => `${x(i)},${y(p[k])}`).join(' ')}"/>`;
    svg += pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p[k])}" r="4" fill="${c}"/>`).join('');
  }
  [0, pts.length - 1].filter((v, i, a) => a.indexOf(v) === i).forEach(i => svg += `<text x="${x(i)}" y="${H - 4}" fill="#9aa3ae" font-size="12" text-anchor="${i ? 'end' : 'start'}">${dateStr(pts[i].date)}</text>`);
  svg += '</svg>';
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
  const used = Object.keys(EXERCISES).filter(ex => history(ex).length);
  sel = sel && used.includes(sel) ? sel : used[0];
  const sorted = [...sessions].sort((a, b) => b.date - a.date);
  const vol = s => s.items.reduce((a, it) => a + it.sets.reduce((b, x) => b + (x.w || 0) * (EXERCISES[it.ex].time ? 0 : x.r || 0), 0), 0);
  app.innerHTML = `<div class="card"><select id="sel">${used.map(ex => `<option value="${ex}" ${ex === sel ? 'selected' : ''}>${esc(EXERCISES[ex].name)}</option>`).join('')}</select>
    <div style="margin-top:12px">${chartFor(sel)}</div></div>
    <h2 style="font-size:17px;margin:18px 0 10px">Historia treningów</h2>
    ${sorted.map(s => { const d = PLAN.find(x => x.id === s.day); return `<div class="card row"><div class="grow"><b>${d.name}: ${d.title}</b><div class="muted small">${new Date(s.date).toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'long' })}${s.minutes ? ' · ' + s.minutes + ' min' : ''} · objętość ${Math.round(vol(s)).toLocaleString('pl-PL')} kg</div></div><button class="link" data-del="${s.id}" style="color:var(--soft)">Usuń</button></div>`; }).join('')}`;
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
  <div class="card"><h3 style="font-size:16px;margin-bottom:6px">Kopia zapasowa</h3>
    <p class="muted small" style="margin-top:0">Dane są tylko w tym telefonie. Zrób kopię co jakiś czas (filmy nie są w niej zawarte).</p>
    <div class="row"><button class="btn grow" id="exp">⬇ Eksportuj</button><label class="btn grow">⬆ Importuj<input type="file" accept=".json,application/json" id="imp" hidden></label></div></div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:6px">Instalacja na telefonie</h3>
    <p class="small muted" style="margin:0">Android (Chrome): menu ⋮ → „Dodaj do ekranu głównego” / „Zainstaluj aplikację”.<br>iPhone (Safari): Udostępnij → „Do ekranu początkowego”.<br>Po pierwszym otwarciu działa bez internetu.</p></div>
  <button class="btn danger wide" id="wipe">Usuń wszystkie dane</button>`;
  $('#exp').onclick = () => {
    const blob = new Blob([JSON.stringify({ v: 1, sessions, links }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `trening-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };
  $('#imp').onchange = async e => {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      if (!Array.isArray(d.sessions)) throw 0;
      if (!confirm(`Zaimportować ${d.sessions.length} treningów? Obecna historia zostanie zastąpiona.`)) return;
      sessions = d.sessions; links = d.links || {}; saveSessions(); store.set('tr_links', links); toast('Zaimportowano');
    } catch { toast('To nie jest plik kopii'); }
  };
  $('#wipe').onclick = () => { if (confirm('Usunąć całą historię? Tego nie da się cofnąć.')) { sessions = []; draft = null; saveSessions(); saveDraft(); toast('Wyczyszczono'); } };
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
  if (a === 'day') viewDay(b);
  else if (a === 'ex') viewExercise(b);
  else if (a === 'progress') viewProgress();
  else if (a === 'settings') viewSettings();
  else viewHome();
  keepAwake(!!draft);
}
addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
