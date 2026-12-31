/* =========================================================
   Chess rules and a small computer player. No page code here, so it can be tested alone.
   Squares are 0 to 63: 0 = a8 (top left), 63 = h1. White pieces are capitals (PNBRQK), black are small letters.
   A state = { b: [64 pieces or ''], w: is it White's turn?, c: castling rights 'KQkq', ep: en passant square or -1, h: moves since a capture or pawn move }
   A move  = { f: from, t: to, p?: promotion piece, x?: square of a pawn taken en passant, r?: [rook from, rook to] }
   ========================================================= */
(function (root) {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const sq = n => 'abcdefgh'[n % 8] + (8 - (n >> 3)), at = s => 'abcdefgh'.indexOf(s[0]) + (8 - +s[1]) * 8;
  const white = p => p !== '' && p < 'a';
  function parse(fen) {
    const [rows, w, c, ep, h] = fen.split(' '), b = [];
    for (const ch of rows.replace(/\//g, '')) if (ch > '0' && ch < '9') for (let i = 0; i < +ch; i++) b.push(''); else b.push(ch);
    return { b, w: w !== 'b', c: !c || c === '-' ? '' : c, ep: !ep || ep === '-' ? -1 : at(ep), h: +h || 0 };
  }
  const key = s => s.b.map(p => p || '.').join('') + s.w + s.c + s.ep;
  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], LINE = [[-1, 0], [1, 0], [0, -1], [0, 1]], KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const WAYS = { N: KN, B: DIAG, R: LINE, Q: [...DIAG, ...LINE], K: [...DIAG, ...LINE] };

  // is square n attacked by White (byW) or Black?
  function attacked(b, n, byW) {
    const r = n >> 3, c = n % 8, is = (y, x, ps) => { if (y < 0 || y > 7 || x < 0 || x > 7) return false; const p = b[y * 8 + x]; return p !== '' && white(p) === byW && ps.includes(p.toUpperCase()); };
    const pr = byW ? r + 1 : r - 1; if (is(pr, c - 1, 'P') || is(pr, c + 1, 'P')) return true;
    for (const [y, x] of KN) if (is(r + y, c + x, 'N')) return true;
    for (const [y, x] of WAYS.K) if (is(r + y, c + x, 'K')) return true;
    for (const [dirs, ps] of [[DIAG, 'BQ'], [LINE, 'RQ']]) for (const [y, x] of dirs)
      for (let i = r + y, j = c + x; i >= 0 && i < 8 && j >= 0 && j < 8; i += y, j += x) { if (b[i * 8 + j] === '') continue; if (is(i, j, ps)) return true; break; }
    return false;
  }
  const inCheck = (s, w = s.w) => { const k = s.b.indexOf(w ? 'K' : 'k'); return k >= 0 && attacked(s.b, k, !w); };

  // moves by the shape of the piece; a king may still be left in check (legal() removes those)
  function rough(s, only) {
    const { b, w } = s, out = [];
    for (let f = 0; f < 64; f++) {
      const p = b[f]; if (p === '' || white(p) !== w || (only !== undefined && only !== f)) continue;
      const r = f >> 3, c = f % 8, P = p.toUpperCase();
      if (P === 'P') {
        const d = w ? -8 : 8, last = w ? 0 : 7, push = (t, x) => { if (t >> 3 === last && !s.pawns) for (const q of 'QRBN') out.push({ f, t, p: q }); else out.push(x === undefined ? { f, t } : { f, t, x }); };
        if (b[f + d] === '') { push(f + d); if (r === (w ? 6 : 1) && b[f + 2 * d] === '') out.push({ f, t: f + 2 * d }); }
        for (const x of [-1, 1]) { if (c + x < 0 || c + x > 7) continue; const t = f + d + x;
          if (b[t] !== '' && b[t] !== undefined && white(b[t]) !== w) push(t); else if (t === s.ep && b[t] === '') push(t, t - d); }
        continue;
      }
      for (const [y, x] of WAYS[P]) for (let i = r + y, j = c + x; i >= 0 && i < 8 && j >= 0 && j < 8; i += y, j += x) {
        const q = b[i * 8 + j]; if (q === '' || white(q) !== w) out.push({ f, t: i * 8 + j }); if (q !== '' || P === 'N' || P === 'K') break; }
      if (P === 'K' && f === (w ? 60 : 4)) for (const [right, step, rook, clear] of [[w ? 'K' : 'k', 1, f + 3, [f + 1, f + 2]], [w ? 'Q' : 'q', -1, f - 4, [f - 1, f - 2, f - 3]]])
        if (s.c.includes(right) && b[rook] === (w ? 'R' : 'r') && clear.every(n => b[n] === '') && ![f, f + step, f + 2 * step].some(n => attacked(b, n, !w))) out.push({ f, t: f + 2 * step, r: [rook, f + step] });
    }
    return out;
  }
  function make(s, m) {
    const b = s.b.slice(), p = b[m.f], P = p.toUpperCase(), took = b[m.t] !== '' || m.x !== undefined;
    b[m.t] = m.p ? (s.w ? m.p : m.p.toLowerCase()) : p; b[m.f] = '';
    if (m.x !== undefined) b[m.x] = ''; if (m.r) { b[m.r[1]] = b[m.r[0]]; b[m.r[0]] = ''; }
    let c = s.c; if (c) { const lose = x => { c = c.replace(x, ''); }; for (const n of [m.f, m.t]) { if (n === 60) { lose('K'); lose('Q'); } if (n === 4) { lose('k'); lose('q'); } if (n === 63) lose('K'); if (n === 56) lose('Q'); if (n === 7) lose('k'); if (n === 0) lose('q'); } }
    const o = { b, w: !s.w, c, ep: P === 'P' && Math.abs(m.t - m.f) === 16 ? (m.f + m.t) / 2 : -1, h: took || P === 'P' ? 0 : s.h + 1 }; if (s.pawns) o.pawns = true; return o;
  }
  const legal = (s, only) => rough(s, only).filter(m => !inCheck(make(s, m), s.w));

  // null while the game goes on, otherwise { win: true for White / false for Black, or null for a draw, why }
  function result(s, past = []) {
    if (s.pawns) { // Pawn Battle: reach the far side, or take every enemy pawn
      if (s.b.slice(0, 8).includes('P') || !s.b.includes('p')) return { win: true, why: s.b.includes('p') ? 'reached the other side' : 'took every pawn' };
      if (s.b.slice(56).includes('p') || !s.b.includes('P')) return { win: false, why: s.b.includes('P') ? 'reached the other side' : 'took every pawn' };
      return legal(s).length ? null : { win: null, why: 'no pawn can move' };
    }
    if (!legal(s).length) return inCheck(s) ? { win: !s.w, why: 'checkmate' } : { win: null, why: 'stalemate' };
    if (s.h >= 100) return { win: null, why: '50 moves each with no capture or pawn move' };
    const k = key(s); if (past.filter(x => x === k).length >= 3) return { win: null, why: 'the same position came 3 times' };
    const left = s.b.map((p, i) => [p.toUpperCase(), i]).filter(([p]) => p && p !== 'K');
    if (!left.length || (left.length === 1 && 'NB'.includes(left[0][0])) || (left.every(([p]) => p === 'B') && new Set(left.map(([, i]) => ((i >> 3) + i) % 2)).size === 1)) return { win: null, why: 'not enough pieces left to checkmate' };
    return null;
  }

  /* ---------- the computer player ---------- */
  const VAL = { P: 100, N: 310, B: 325, R: 500, Q: 900, K: 0 }, MATE = 100000;
  function score(s) { // from the side to move
    let v = 0, men = 0; for (const p of s.b) if (p !== '' && !'PpKk'.includes(p)) men++;
    for (let i = 0; i < 64; i++) { const p = s.b[i]; if (p === '') continue; const w = white(p), P = p.toUpperCase(), r = w ? 7 - (i >> 3) : i >> 3, c = i % 8, mid = 6 - Math.abs(c - 3.5) - Math.abs((i >> 3) - 3.5);
      let x = VAL[P]; if (P === 'P') x += s.pawns ? r * r * 12 : r * 6 + (c > 1 && c < 6 ? r * 3 : 0); else if (P === 'N') x += mid * 8; else if (P === 'B') x += mid * 4; else if (P === 'Q') x += mid; else if (P === 'K') x += men > 5 ? (r === 0 ? (c > 5 || c < 3 ? 30 : 0) : -r * 20) : mid * 6; v += w ? x : -x; }
    return s.w ? v : -v;
  }
  const gain = (s, m) => (s.b[m.t] !== '' ? VAL[s.b[m.t].toUpperCase()] * 10 - VAL[s.b[m.f].toUpperCase()] + 10000 : 0) + (m.p === 'Q' ? 9000 : 0);
  function search(s, d, a, z, ply, q) {
    if (s.pawns) { const g = result(s); if (g) return g.win === null ? 0 : g.win === s.w ? MATE - ply : ply - MATE; }
    let ms = rough(s); const chk = !s.pawns && inCheck(s);
    if (d <= 0 && !chk || q > 5) { const v = score(s); if (v >= z || q > 5) return v; if (v > a) a = v; ms = ms.filter(m => s.b[m.t] !== '' || m.p === 'Q'); q++; }
    ms.sort((x, y) => gain(s, y) - gain(s, x)); let any = false;
    for (const m of ms) { const n = make(s, m); if (inCheck(n, s.w)) continue; any = true; const v = -search(n, d - 1, -z, -a, ply + 1, q); if (v >= z) return v; if (v > a) a = v; }
    if (!any && d > 0) return chk ? ply - MATE : 0;
    if (!any && chk) return ply - MATE;
    return a;
  }
  // every legal move with its value, best first
  function rank(s, depth) { return legal(s).map(m => ({ m, v: -search(make(s, m), depth - 1, -Infinity, Infinity, 1, 0) })).sort((a, b) => b.v - a.v); }
  // level 1: often plays anything · 2: looks one move ahead, sometimes slips · 3: looks further and rarely slips
  function pick(s, level, rand = Math.random) {
    const all = legal(s); if (!all.length) return null;
    if (level === 1 && rand() < .6) return all[Math.floor(rand() * all.length)];
    const r = rank(s, level === 3 ? 3 : level === 2 ? 2 : 1), slack = level === 3 ? 15 : level === 2 ? 60 : 150, good = r.filter(x => x.v >= r[0].v - slack);
    return r[0].v > MATE - 50 ? r[0].m : good[Math.floor(rand() * good.length)].m;
  }
  const mates = s => legal(s).filter(m => { const n = make(s, m); return inCheck(n) && !legal(n).length; });
  const api = { START, parse, key, sq, at, white, attacked, inCheck, rough, legal, make, result, rank, pick, mates, score };
  if (typeof module !== 'undefined') module.exports = api; else root.Chess = api;
})(typeof window !== 'undefined' ? window : globalThis);
