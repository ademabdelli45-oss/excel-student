// Excel Live Quiz engine (ported from the Teacher Hub GameZone.gs). Deployed as Supabase edge function "qz".
const SB = Deno.env.get('SUPABASE_URL')!;
const SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const AN = Deno.env.get('SUPABASE_ANON_KEY')!;
const PLAY = 'https://ademabdelli45-oss.github.io/excel-student/games/quiz.html';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const H = { apikey: SR, Authorization: 'Bearer ' + SR, 'Content-Type': 'application/json' };
async function rest(path: string, init: any = {}) {
  const r = await fetch(SB + '/rest/v1/' + path, { ...init, headers: { ...H, ...(init.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw new Error('db ' + r.status + ' ' + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}
class Conflict extends Error {}
const exp = () => new Date(Date.now() + 6 * 3600e3).toISOString();

function engineFactory(ctx: any) {
  const CacheService = { getScriptCache: () => ({
    get: (k: string) => (k in ctx.mem ? JSON.stringify(ctx.mem[k]) : null),
    put: (k: string, v: string) => { ctx.mem[k] = JSON.parse(v); ctx.dirty[k] = 1; },
    getAll: (keys: string[]) => { const o: any = {}; keys.forEach(k => { if (k in ctx.mem) o[k] = JSON.stringify(ctx.mem[k]); }); return o; },
    remove: (k: string) => { delete ctx.mem[k]; }
  }) };
  const LockService = { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) };
  const ScriptApp = { getService: () => ({ getUrl: () => PLAY }) };
  const Utilities = { formatDate: (d: Date) => new Date(d.getTime() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') };
  const LH_TABLES: any = {};
  const lhAdd_ = (_t: string, rec: any) => { ctx.save.push(rec); };
  const lhRows_ = (_t: string) => ctx.hist || [];
  var QZ_TTL = 21600;
  var QZ_THEMES = [
    { id: 'excel',  name: 'Excel Classic',  emoji: ['⭐','✏️','📚','🎓'], bg: ['#0b2a33','#2a8c84'], card: '#ffffffee', ink: '#0b2a33', sub: '#5b7078', acc: '#f2c14e', a: ['#e5383b','#2b6cb0','#e0a800','#2f9e75'] },
    { id: 'neon',   name: 'Neon Arcade',    emoji: ['🕹️','👾','⚡','💜'], bg: ['#1a0533','#6a11cb'], card: '#2a0f4aee', ink: '#ffffff', sub: '#c9b3ff', acc: '#ff2e93', a: ['#ff2e93','#00d4ff','#ffe600','#39ff14'], dark: 1 },
    { id: 'ocean',  name: 'Ocean Deep',     emoji: ['🐠','🐳','🌊','🦀'], bg: ['#012a4a','#0096c7'], card: '#ffffffee', ink: '#012a4a', sub: '#4a6b82', acc: '#ffd166', a: ['#ef476f','#118ab2','#ffd166','#06d6a0'] },
    { id: 'sunset', name: 'Sunset Beach',   emoji: ['🌴','🌅','🍹','🐚'], bg: ['#ff6b6b','#feca57'], card: '#fffaf0ee', ink: '#5a2a1a', sub: '#8a5a44', acc: '#ee5253', a: ['#ee5253','#2e86de','#f9a825','#10ac84'], fg: '#4a1d10' },
    { id: 'jungle', name: 'Jungle Safari',  emoji: ['🦁','🐒','🌿','🦜'], bg: ['#0b3d20','#4c9a2a'], card: '#f6fff0ee', ink: '#0b3d20', sub: '#4a6b4a', acc: '#ffb703', a: ['#d62828','#1d70b8','#ffb703','#2d9d4b'] },
    { id: 'space',  name: 'Outer Space',    emoji: ['🚀','🪐','👽','🌙'], bg: ['#050816','#27306b'], card: '#141a45ee', ink: '#ffffff', sub: '#aab4ff', acc: '#7df9ff', a: ['#ff5d73','#5b8cff','#ffd24c','#47e08e'], dark: 1 },
    { id: 'candy',  name: 'Candy Pop',      emoji: ['🍭','🍩','🧁','🍬'], bg: ['#ff9ad5','#a29bfe'], card: '#ffffffee', ink: '#4a1d5c', sub: '#8a5aa0', acc: '#ff4fa3', a: ['#ff4fa3','#4d7cfe','#ffc400','#22c58b'] },
    { id: 'winter', name: 'Winter Camp',    emoji: ['❄️','⛄','🎿','🧣'], bg: ['#1b4965','#9ad1ec'], card: '#ffffffee', ink: '#12344d', sub: '#4a6b82', acc: '#e63946', a: ['#e63946','#1d5fa8','#f4a300','#2a9d8f'], fg: '#0d2a40' },
    { id: 'spooky', name: 'Spooky Night',   emoji: ['🎃','👻','🦇','🕸️'], bg: ['#120a1a','#5b2a00'], card: '#241530ee', ink: '#fff4e0', sub: '#e0b48a', acc: '#ff7a00', a: ['#e5383b','#7b4bd6','#ff9f1c','#3ab07a'], dark: 1 },
    { id: 'pixel',  name: 'Retro Pixel',    emoji: ['🟩','🎮','💾','🔋'], bg: ['#06140a','#0f3d1c'], card: '#0b2412ee', ink: '#b6ffb0', sub: '#6fd37a', acc: '#39ff14', a: ['#ff4d4d','#4da6ff','#ffe14d','#39ff14'], dark: 1 },
    { id: 'gold',   name: 'Golden Hour',    emoji: ['👑','🏆','💎','✨'], bg: ['#2b1d0e','#b8860b'], card: '#fff8e6ee', ink: '#3b2a10', sub: '#7a6540', acc: '#b8860b', a: ['#c1121f','#1b5fa6','#e09f00','#2d8a4e'] },
    { id: 'paper',  name: 'Clean Light',    emoji: ['⬜','🔷','🔶','⚪'], bg: ['#eef3f7','#d9e4ec'], card: '#ffffff', ink: '#14262d', sub: '#6a7c83', acc: '#2a8c84', a: ['#d9534f','#2b6cb0','#e0a800','#2f9e75'], fg: '#14262d' }
  ];
  
  function qzCache_() { return CacheService.getScriptCache(); }
  function qzGet_(pin) { var s = qzCache_().get('qz:' + pin); return s ? JSON.parse(s) : null; }
  function qzPut_(g) { g.v = (g.v || 0) + 1; qzCache_().put('qz:' + g.pin, JSON.stringify(g), QZ_TTL); }
  function qzGetMany_(keys) {
    var out = {}, c = qzCache_();
    for (var i = 0; i < keys.length; i += 90) {
      var part = c.getAll(keys.slice(i, i + 90));
      for (var k in part) { try { out[k] = JSON.parse(part[k]); } catch (e) {} }
    }
    return out;
  }
  function qzNorm_(s) { return String(s == null ? '' : s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim(); }
  function qzRand_(n) { var s = ''; var a = 'abcdefghijklmnopqrstuvwxyz0123456789'; for (var i = 0; i < n; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
  function qzShuffle_(arr) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  function qzSeedShuffle_(arr, seed) {
    var h = 2166136261; for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }
    for (var k = arr.length - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)); var t = arr[k]; arr[k] = arr[j]; arr[j] = t; }
    return arr;
  }
  function qzLock_(fn) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try { return fn(); } finally { lock.releaseLock(); }
  }
  
  function qzCleanQ_(q) {
    var t = ['mc', 'tf', 'type', 'poll'].indexOf(q.type) >= 0 ? q.type : 'mc';
    var o = (q.o || []).map(function (s) { return String(s == null ? '' : s).trim().slice(0, 120); }).filter(function (s) { return s; });
    var out = { q: String(q.q || '').trim().slice(0, 300), type: t, o: o, t: Math.max(5, Math.min(600, +q.t || 20)), p: (q.p === 0 || q.p === '0') ? 0 : (+q.p === 2 ? 2 : 1), img: /^https?:\/\//i.test(q.img || '') ? String(q.img).slice(0, 500) : '' };
    if (!out.q) throw new Error('Every question needs some text');
    if (t === 'tf') { out.o = ['True', 'False']; out.a = +q.a === 1 ? 1 : 0; }
    else if (t === 'type') {
      var acc = (Array.isArray(q.a) ? q.a : String(q.a || '').split('|')).map(function (s) { return String(s).trim(); }).filter(function (s) { return s; });
      if (!acc.length) throw new Error('Type-answer questions need at least one accepted answer');
      out.a = acc.slice(0, 8); out.o = [];
    } else if (t === 'poll') { if (o.length < 2) throw new Error('A poll needs 2 or more options'); out.o = o.slice(0, 4); out.a = -1; out.p = 0; }
    else {
      if (o.length < 2) throw new Error('"' + out.q.slice(0, 30) + '" needs at least 2 options');
      out.o = o.slice(0, 4); out.a = Math.max(0, Math.min(out.o.length - 1, +q.a | 0));
    }
    return out;
  }
  function qzCheck_(q, c) {
    if (q.type === 'poll') return false;
    if (q.type === 'type') { var n = qzNorm_(c); return !!n && q.a.some(function (x) { return qzNorm_(x) === n; }); }
    return +c === q.a && c !== null && c !== '';
  }
  function qzPub_(q) { return { q: q.q, type: q.type, o: q.o, t: q.t, p: q.p, img: q.img }; }
  
  /* ---------------- host side ---------------- */
  function qzHost_(role, fn, args) {
    if (role === 'office') throw new Error('Teachers only');
    var o = args[0];
    if (fn === 'qzInit') return { themes: QZ_THEMES, url: ScriptApp.getService().getUrl() };
    if (fn === 'qzCreate') return qzCreate_(o);
    if (fn === 'qzState') return qzHostState_(o, args[1]);
    if (fn === 'qzAct') return qzAct_(o, args[1], args[2]);
    if (fn === 'qzHistory') return qzHistory_();
    throw new Error('Unknown quiz action');
  }
  
  function qzCreate_(o) {
    if (!o || !Array.isArray(o.q) || !o.q.length) throw new Error('Add at least one question');
    if (o.q.length > 80) throw new Error('Maximum 80 questions');
    var exam = o.mode === 'exam';
    var qs = o.q.map(qzCleanQ_);
    var op = o.opts || {};
    if (op.shuffleA) qs.forEach(function (q) { if (q.type === 'mc' && q.o.length > 1) { var idx = qzShuffle_(q.o.map(function (_, i) { return i; })); q.o = idx.map(function (i) { return q.o[i]; }); q.a = idx.indexOf(q.a); } });
    if (op.shuffleQ && !exam) qzShuffle_(qs);
    var pin; var tries = 0;
    do { pin = String(Math.floor(100000 + Math.random() * 900000)); tries++; } while (qzGet_(pin) && tries < 20);
    var g = {
      pin: pin, mode: exam ? 'exam' : 'live', title: String(o.title || 'Quiz').slice(0, 80), theme: o.theme || 'excel', owner: String(o.owner || '').slice(0, 60), cls: String(o.cls || '').slice(0, 60),
      q: qs, ph: 'lobby', qi: -1, qStart: 0, add: 0, players: [], created: Date.now(), v: 0,
      opts: { text: op.text !== false, music: op.music !== false, shuffleExam: !!op.shuffleExam, showScore: op.showScore !== false, review: !!op.review, minutes: Math.max(1, Math.min(240, +op.minutes || 30)) }
    };
    qzPut_(g);
    return { pin: pin, url: ScriptApp.getService().getUrl() + '?pin=' + pin };
  }
  
  function qzTop_(g, n) {
    var arr = g.players.slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0) || a.name.localeCompare(b.name); });
    return n ? arr.slice(0, n) : arr;
  }
  function qzScoreRound_(g) {
    var q = g.q[g.qi]; var keys = g.players.map(function (p) { return 'qza:' + g.pin + ':' + g.qi + ':' + p.id; });
    var got = qzGetMany_(keys); var lim = (q.t + (g.add || 0)) * 1000;
    var before = qzTop_(g); before.forEach(function (p, i) { p.prev = i + 1; });
    var counts = q.o.length ? q.o.map(function () { return 0; }) : []; var typed = {}; var right = 0, answered = 0;
    g.players.forEach(function (p) {
      var a = got['qza:' + g.pin + ':' + g.qi + ':' + p.id]; var ok = false, pts = 0;
      if (a && a.t - g.qStart <= lim + 2000) {
        answered++;
        var el = Math.max(0, Math.min(a.t - g.qStart, lim));
        if (q.type === 'type') { var k = String(a.c).slice(0, 40); typed[k] = (typed[k] || 0) + 1; } else if (counts[a.c] !== undefined) counts[a.c]++;
        ok = qzCheck_(q, a.c);
        if (ok && q.p) { p.st = (p.st || 0) + 1; pts = Math.round((1 - (el / lim) / 2) * 1000) * q.p + Math.min(p.st - 1, 5) * 100; right++; p.corr = (p.corr || 0) + 1; }
      }
      if (!ok && q.type !== 'poll') p.st = 0;
      p.last = { ok: ok, pts: pts, c: a ? a.c : null, no: !a };
      p.score = (p.score || 0) + pts;
    });
    qzTop_(g).forEach(function (p, i) { p.rank = i + 1; });
    g.stat = { counts: counts, typed: typed, right: right, answered: answered };
  }
  function qzTick_(g) {
    if (g.mode === 'live' && g.ph === 'q' && Date.now() > g.qStart + ((g.q[g.qi].t + (g.add || 0)) * 1000) + 800) { qzScoreRound_(g); g.ph = 'reveal'; return true; }
    if (g.mode === 'exam' && g.ph === 'exam' && Date.now() > g.qStart + g.opts.minutes * 60000 + 5000) { qzFinish_(g); return true; }
    return false;
  }
  function qzExamGrade_(g) {
    var keys = g.players.map(function (p) { return 'qze:' + g.pin + ':' + p.id; });
    var got = qzGetMany_(keys);
    g.players.forEach(function (p) {
      var d = got['qze:' + g.pin + ':' + p.id] || { a: {} }; var sc = 0, ans = 0;
      g.q.forEach(function (q, i) { var c = d.a ? d.a[i] : undefined; if (c !== undefined && c !== null && c !== '') ans++; if (q.p && qzCheck_(q, c)) sc++; });
      p.score = sc; p.ans = ans; p.sub = !!d.sub; p.total = g.q.filter(function (q) { return q.p; }).length;
    });
  }
  function qzFinish_(g) {
    if (g.ph === 'final') return;
    if (g.mode === 'exam') qzExamGrade_(g);
    g.ph = 'final'; g.ended = Date.now();
    qzTop_(g).forEach(function (p, i) { p.rank = i + 1; });
    qzSave_(g);
  }
  function qzSave_(g) {
    try {
      if (!LH_TABLES.quiz_results) LH_TABLES.quiz_results = ['id', 'date', 'title', 'mode', 'owner', 'class', 'players', 'questions', 'results'];
      lhAdd_('quiz_results', { date: Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm'), title: g.title, mode: g.mode, owner: g.owner, class: g.cls, players: g.players.length, questions: g.q.length,
        results: JSON.stringify(qzTop_(g).map(function (p) { return [p.name, p.cls || '', p.score || 0, p.total || g.q.length, p.corr || 0]; })).slice(0, 45000) });
    } catch (e) { }
  }
  function qzHistory_() {
    try { if (!LH_TABLES.quiz_results) LH_TABLES.quiz_results = ['id', 'date', 'title', 'mode', 'owner', 'class', 'players', 'questions', 'results']; return lhRows_('quiz_results').slice(-30).reverse().map(function (r) { return { date: r.date, title: r.title, mode: r.mode, owner: r.owner, cls: r.class, players: r.players, questions: r.questions }; }); } catch (e) { return []; }
  }
  
  function qzHostView_(g) {
    var q = g.qi >= 0 && g.q[g.qi] ? g.q[g.qi] : null;
    var v = { pin: g.pin, v: g.v, mode: g.mode, ph: g.ph, title: g.title, theme: g.theme, qi: g.qi, nq: g.q.length, now: Date.now(), opts: g.opts, url: ScriptApp.getService().getUrl() + '?pin=' + g.pin, players: g.players.length };
    v.names = g.players.map(function (p) { return { id: p.id, name: p.name, cls: p.cls || '' }; });
    if (g.mode === 'live') {
      if (q) { v.q = (g.ph === 'q') ? qzPub_(q) : q; v.qStart = g.qStart; v.limit = (q.t + (g.add || 0)) * 1000; }
      if (g.ph === 'q') { var keys = g.players.map(function (p) { return 'qza:' + g.pin + ':' + g.qi + ':' + p.id; }); v.answered = Object.keys(qzGetMany_(keys)).length; }
      if (g.ph === 'reveal' || g.ph === 'lb') { v.stat = g.stat; }
      if (g.ph === 'lb' || g.ph === 'reveal' || g.ph === 'final') { v.top = qzTop_(g, g.ph === 'final' ? 0 : 5).map(function (p) { return { id: p.id, name: p.name, score: p.score || 0, prev: p.prev || 0, st: p.st || 0, rank: p.rank || 0 }; }); }
    } else {
      var keys2 = g.players.map(function (p) { return 'qze:' + g.pin + ':' + p.id; });
      var got = g.ph === 'exam' ? qzGetMany_(keys2) : {};
      v.rows = g.players.map(function (p) { var d = got['qze:' + g.pin + ':' + p.id]; var n = 0; if (d && d.a) for (var k in d.a) { if (d.a[k] !== null && d.a[k] !== '') n++; } return { id: p.id, name: p.name, cls: p.cls || '', done: g.ph === 'final' ? (p.ans || 0) : n, sub: g.ph === 'final' ? !!p.sub : !!(d && d.sub), score: g.ph === 'final' ? p.score : null, total: p.total }; });
      v.qStart = g.qStart; v.limit = g.opts.minutes * 60000;
      if (g.ph === 'final') v.rows.sort(function (a, b) { return (b.score || 0) - (a.score || 0) || a.name.localeCompare(b.name); });
    }
    return v;
  }
  
  function qzHostState_(pin, ver) {
    var g = qzGet_(String(pin)); if (!g) throw new Error('This game has ended or expired');
    if (qzTick_(g)) { return qzLock_(function () { var g2 = qzGet_(String(pin)); qzTick_(g2); qzPut_(g2); return qzHostView_(g2); }); }
    return qzHostView_(g);
  }
  
  function qzAct_(pin, act, arg) {
    return qzLock_(function () {
      var g = qzGet_(String(pin)); if (!g) throw new Error('This game has ended or expired');
      qzTick_(g);
      var now = Date.now();
      if (act === 'start' && g.ph === 'lobby') {
        if (!g.players.length && g.mode === 'live') throw new Error('Wait for at least one player to join');
        if (g.mode === 'live') { g.ph = 'q'; g.qi = 0; g.qStart = now + 400; g.add = 0; } else { g.ph = 'exam'; g.qStart = now; }
      } else if (act === 'reveal' && g.ph === 'q') { qzScoreRound_(g); g.ph = 'reveal'; }
      else if (act === 'lb' && g.ph === 'reveal') { g.ph = 'lb'; }
      else if (act === 'next' && (g.ph === 'reveal' || g.ph === 'lb')) {
        if (g.ph === 'reveal') { /* lb skipped */ }
        if (g.qi + 1 < g.q.length) { g.qi++; g.ph = 'q'; g.qStart = now + 400; g.add = 0; g.stat = null; } else qzFinish_(g);
      } else if (act === 'more' && g.ph === 'q') { g.add = (g.add || 0) + 10; }
      else if (act === 'kick') { g.players = g.players.filter(function (p) { return p.id !== arg; }); }
      else if (act === 'end') { if (g.mode === 'live' && g.ph === 'q') qzScoreRound_(g); qzFinish_(g); }
      qzPut_(g);
      return qzHostView_(g);
    });
  }
  
  /* ---------------- player side (public) ---------------- */
  function qz_play(act, pin, pid, arg) {
    pin = String(pin || '').replace(/\D/g, '').slice(0, 6);
    if (act === 'join') return qzJoin_(pin, arg || {});
    var g = qzGet_(pin);
    if (!g) return { gone: 1 };
    if (act === 'info') return { mode: g.mode, title: g.title, theme: g.theme, ph: g.ph, minutes: g.opts.minutes };
    var me = g.players.filter(function (p) { return p.id === pid; })[0];
    if (!me) return { kicked: 1 };
    if (act === 'answer') return qzAnswer_(g, me, arg);
    if (act === 'save') return qzExamSave_(g, me, arg, false);
    if (act === 'submit') return qzExamSave_(g, me, arg, true);
    if (act === 'exam') return qzExamPaper_(g, me);
    return qzPlayView_(g, me);
  }
  function qzJoin_(pin, o) {
    var name = String(o.name || '').replace(/[<>]/g, '').trim().slice(0, 20);
    if (!name) throw new Error('Type your name');
    return qzLock_(function () {
      var g = qzGet_(pin); if (!g) throw new Error('Game PIN not found. Check the number on the screen.');
      if (g.ph === 'final') throw new Error('This game has finished');
      if (g.mode === 'live' && g.ph !== 'lobby') throw new Error('The game has already started');
      if (g.mode === 'exam' && g.ph === 'exam' && Date.now() > g.qStart + g.opts.minutes * 60000) throw new Error('The exam time is over');
      if (g.players.length >= 60) throw new Error('This game is full (60 players)');
      var base = name, n = 1; while (g.players.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); })) { n++; name = base + ' ' + n; }
      var p = { id: qzRand_(8), name: name, cls: String(o.cls || '').replace(/[<>]/g, '').trim().slice(0, 30), score: 0, st: 0 };
      g.players.push(p); qzPut_(g);
      return { pid: p.id, name: p.name };
    });
  }
  function qzAnswer_(g, me, c) {
    if (g.mode !== 'live' || g.ph !== 'q') return { late: 1 };
    var q = g.q[g.qi]; var now = Date.now();
    if (now > g.qStart + (q.t + (g.add || 0)) * 1000 + 1500) return { late: 1 };
    var key = 'qza:' + g.pin + ':' + g.qi + ':' + me.id;
    if (qzCache_().get(key)) return { dup: 1 };
    c = q.type === 'type' ? String(c == null ? '' : c).slice(0, 60) : (+c | 0);
    qzCache_().put(key, JSON.stringify({ c: c, t: now }), QZ_TTL);
    return { ok: 1 };
  }
  function qzPlayView_(g, me) {
    var v = { v: g.v, now: Date.now(), ph: g.ph, mode: g.mode, theme: g.theme, title: g.title, nq: g.q.length, qi: g.qi, name: me.name, score: me.score || 0, st: me.st || 0, text: g.opts.text };
    if (g.mode === 'live') {
      if (g.ph === 'q') {
        var q = g.q[g.qi]; v.q = { type: q.type, n: q.o.length, o: g.opts.text ? q.o : null, t: q.t, q: g.opts.text ? q.q : '' }; v.qStart = g.qStart; v.limit = (q.t + (g.add || 0)) * 1000;
        var a = qzCache_().get('qza:' + g.pin + ':' + g.qi + ':' + me.id); v.answered = !!a; if (a) v.c = JSON.parse(a).c;
        if (Date.now() > v.qStart + v.limit + 800) { qzTick_(g); }
      }
      if (g.ph === 'reveal' || g.ph === 'lb') { v.last = me.last || null; v.rank = me.rank || 0; v.prev = me.prev || 0; v.total = g.players.length; var q2 = g.q[g.qi]; v.qt = q2.type; if (q2.type === 'type') v.right = q2.a[0]; v.ra = q2.type === 'type' ? -1 : q2.a; }
      if (g.ph === 'final') { v.rank = me.rank || qzTop_(g).map(function (p) { return p.id; }).indexOf(me.id) + 1; v.total = g.players.length; v.corr = me.corr || 0; v.top3 = qzTop_(g, 3).map(function (p) { return [p.name, p.score || 0]; }); }
      if (g.ph === 'lb') v.top = qzTop_(g, 5).map(function (p) { return [p.name, p.score || 0]; });
    } else {
      if (g.ph === 'exam') { v.qStart = g.qStart; v.limit = g.opts.minutes * 60000; if (Date.now() > g.qStart + v.limit + 5000) { /* host tick will finish */ } }
      if (g.ph === 'final') { v.show = g.opts.showScore; if (g.opts.showScore) { v.score = me.score || 0; v.total = me.total || g.q.length; } v.sub = !!me.sub; }
    }
    return v;
  }
  function qzExamPaper_(g, me) {
    if (g.mode !== 'exam' || (g.ph !== 'exam' && g.ph !== 'final')) return { wait: 1 };
    var idx = g.q.map(function (_, i) { return i; });
    if (g.opts.shuffleExam) qzSeedShuffle_(idx, g.pin + me.id);
    var d = qzCache_().get('qze:' + g.pin + ':' + me.id); d = d ? JSON.parse(d) : { a: {} };
    var out = { order: idx, q: idx.map(function (i) { var q = qzPub_(g.q[i]); q.i = i; return q; }), a: d.a || {}, sub: !!d.sub, qStart: g.qStart, limit: g.opts.minutes * 60000, now: Date.now() };
    if (g.ph === 'final' && g.opts.review) { out.key = g.q.map(function (q) { return q.type === 'type' ? q.a[0] : q.a; }); }
    return out;
  }
  function qzExamSave_(g, me, arg, submit) {
    if (g.mode !== 'exam' || g.ph !== 'exam') return { closed: 1 };
    if (Date.now() > g.qStart + g.opts.minutes * 60000 + 8000) return { closed: 1 };
    var key = 'qze:' + g.pin + ':' + me.id; var cur = qzCache_().get(key); cur = cur ? JSON.parse(cur) : { a: {} };
    if (cur.sub) return { closed: 1 };
    var a = (arg && arg.a) || {}; var clean = {};
    Object.keys(a).forEach(function (k) { var i = +k; if (i >= 0 && i < g.q.length) clean[i] = g.q[i].type === 'type' ? String(a[k] == null ? '' : a[k]).slice(0, 60) : (a[k] === null || a[k] === '' ? null : (+a[k] | 0)); });
    cur.a = clean; if (submit) cur.sub = 1;
    qzCache_().put(key, JSON.stringify(cur), QZ_TTL);
    return { ok: 1, sub: !!submit };
  }
  
  /* public player page */
  return { qzHost_, qz_play, QZ_THEMES };
}

async function load(pin: string) {
  const rows = await rest('qz_kv?select=k,v,ver&or=(k.eq.qz:' + pin + ',k.like.qza:' + pin + ':*,k.like.qze:' + pin + ':*)&exp=gt.' + new Date().toISOString());
  const ctx: any = { mem: {}, dirty: {}, save: [], ver: 0, pin };
  rows.forEach((r: any) => { ctx.mem[r.k] = r.v; if (r.k === 'qz:' + pin) ctx.ver = r.ver; });
  return ctx;
}
async function flush(ctx: any) {
  for (const k of Object.keys(ctx.dirty)) {
    const v = ctx.mem[k];
    if (k.startsWith('qz:')) {
      if (ctx.ver) {
        const r = await rest('qz_kv?k=eq.' + encodeURIComponent(k) + '&ver=eq.' + ctx.ver, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ v, ver: ctx.ver + 1, exp: exp() }) });
        if (!r.length) throw new Conflict();
      } else {
        const r = await fetch(SB + '/rest/v1/qz_kv', { method: 'POST', headers: { ...H, Prefer: 'return=representation' }, body: JSON.stringify({ k, v, ver: 1, exp: exp() }) });
        if (r.status === 409) throw new Conflict(); if (!r.ok) throw new Error('db ' + r.status);
      }
    } else if (k.startsWith('qza:')) {
      await rest('qz_kv', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify({ k, v, ver: 1, exp: exp() }) });
    } else {
      await rest('qz_kv', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ k, v, ver: 1, exp: exp() }) });
    }
  }
  for (const rec of ctx.save) {
    await rest('qz_results', { method: 'POST', body: JSON.stringify({ title: rec.title, mode: rec.mode, owner: rec.owner, cls: rec.class, players: rec.players, questions: rec.questions, results: JSON.parse(rec.results || '[]') }) });
  }
}
async function run(pin: string, fn: (E: any, ctx: any) => any, needHist = false) {
  for (let i = 0; i < 25; i++) {
    const ctx = pin ? await load(pin) : { mem: {}, dirty: {}, save: [], ver: 0 };
    if (needHist) ctx.hist = (await rest('qz_results?select=created,title,mode,owner,cls,players,questions&order=id.desc&limit=30')).reverse().map((r: any) => ({ date: new Date(new Date(r.created).getTime() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' '), title: r.title, mode: r.mode, owner: r.owner, class: r.cls, players: r.players, questions: r.questions }));
    const E = engineFactory(ctx);
    const out = fn(E, ctx);
    try { await flush(ctx); return out; } catch (e) { if (!(e instanceof Conflict)) throw e; await new Promise(r => setTimeout(r, 20 + Math.random() * 60 * (i + 1))); }
  }
  throw new Error('The game is busy, please try again');
}
const tcache: any = {};
async function teacher(auth: string) {
  if (!auth) throw new Error('Sign in as a teacher first');
  const c = tcache[auth]; if (c && c.t > Date.now()) return c.v;
  const u = await fetch(SB + '/auth/v1/user', { headers: { apikey: AN, Authorization: auth } });
  if (!u.ok) throw new Error('Sign in as a teacher first');
  const user = await u.json();
  const t = await rest('teachers?select=id,name,role&user_id=eq.' + user.id);
  if (!t.length) throw new Error('Teachers only');
  tcache[auth] = { v: t[0], t: Date.now() + 120000 }; return t[0];
}
function pinOf(fn: string, args: any[]) {
  if (fn === 'qzState' || fn === 'qzAct') return String(args[0] || '').replace(/\D/g, '').slice(0, 6);
  if (fn === 'qzCreate') return String(100000 + Math.floor(Math.random() * 900000));
  return '';
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const J = (o: any, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
  try {
    const b = await req.json();
    if (b.play) {
      const [act, pin0, pid, arg] = b.play; const pin = String(pin0 || '').replace(/\D/g, '').slice(0, 6);
      if (!/^\d{6}$/.test(pin)) return J({ error: 'Game PIN not found. Check the number on the screen.' });
      if (act === 'join') { const r = await rest('rpc/qz_join', { method: 'POST', body: JSON.stringify({ p_pin: pin, p_name: (arg || {}).name || '', p_cls: (arg || {}).cls || '' }) }); return J(r.error ? { error: r.error } : { ok: r }); }
      const out = await run(pin, (E) => E.qz_play(act, pin, pid, arg));
      return J({ ok: out });
    }
    const fn = String(b.fn || ''); const args = Array.isArray(b.args) ? b.args : [];
    const TT = Deno.env.get('QZ_TEST') || ''; const t = (TT.length > 20 && req.headers.get('x-qz-test') === TT) ? { id: 'T00', name: 'Test', role: 'admin' } : await teacher(req.headers.get('Authorization') || '');
    if (fn === 'qzCreate' && args[0]) args[0].owner = args[0].owner || t.name;
    const pin = pinOf(fn, args);
    const out = await run(pin, (E, ctx) => { if (fn === 'qzCreate') { ctx.mem = {}; } return E.qzHost_('teacher', fn, args); }, fn === 'qzHistory');
    return J({ ok: out });
  } catch (e) { return J({ error: String((e as any)?.message || e) }); }
});
