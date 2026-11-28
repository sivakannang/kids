/* =========================================================
   A smooth "powers of ten" zoom on a <canvas>, used by Zoom Out (to the universe)
   and Zoom In (to the atom). Each level draws itself, centred, in a circle of radius R;
   the next level sits in the middle of the one before, F times smaller (or bigger).

   const zm = Kids.zoomer({
     canvas, levels: [{ n, s, t, light, draw(ctx, R, time) }],
     F: 8,                   // how much bigger each level is than the next
     inward: false,          // true for Zoom In: each next level is SMALLER and sits in the middle
     onLevel(i, maxSeen),    // called when the nearest level changes
   });
   zm.setZ(v), zm.animateTo(level, speed), zm.z
   Helpers for drawing: Kids.zoomer.rng(seed), .glow(ctx, x, y, r, colour, alpha), .stars(rng, n, spread)
   While a level draws, ctx._s is its size on screen (1 = full size): skip small labels when it is below about 0.6.
   ========================================================= */
(function () {
  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  function glow(ctx, x, y, r, c, a = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); ctx.globalAlpha /= a;
  }
  // a reusable star field: [x, y, size, twinkle phase, colour] in the range -1..1
  function stars(r, n, spread = 1.6) {
    const C = ['#ffffff', '#cfe3ff', '#ffe9c4', '#ffd0e0', '#bcd4ff'];
    return Array.from({ length: n }, () => [(r() * 2 - 1) * spread, (r() * 2 - 1) * spread, r() * 1.4 + .3, r() * 6.28, C[Math.floor(r() * C.length)]]);
  }
  function drawStars(ctx, list, R, t, a = 1) {
    for (const [x, y, s, p, c] of list) {
      ctx.globalAlpha = a * (.55 + .45 * Math.sin(t * 2 + p)); ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(x * R, y * R, s, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function zoomer(cfg) {
    const cv = cfg.canvas, ctx = cv.getContext('2d'), L = cfg.levels, F = cfg.F || 8, dir = cfg.inward ? -1 : 1;
    let W = 800, H = 560, dpr = 1, z = 0, anim = null, last = -1, maxSeen = 0, t0 = performance.now();
    const off = document.createElement('canvas'), octx = off.getContext('2d');
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth || 800; W = w; H = Math.round(w * (cfg.ratio || .7));
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    }
    size(); addEventListener('resize', size);
    const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    function frame(now) {
      const t = (now - t0) / 1000;
      if (anim) {
        const dt = Math.min(.05, (now - (anim.last || now)) / 1000); anim.last = now;
        const d = anim.target - z; const mv = Math.sign(d) * Math.min(Math.abs(d), anim.speed * dt * (0.35 + Math.min(1, Math.abs(d))));
        setZ(z + mv, true);
        if (Math.abs(anim.target - z) < 0.002) { setZ(anim.target, true); const a = anim; anim = null; if (a.done) a.done(); }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = cfg.bg || '#03040f'; ctx.fillRect(0, 0, W, H);
      const base = Math.min(W, H) * .46;
      // draw the biggest (outer) scene first, smaller ones on top in the middle
      const order = L.map((lv, k) => [k, Math.pow(F, dir * (k - z))]).sort((a, b) => b[1] - a[1]);
      // the smallest scene that is still full size or bigger is the background; it covers everything bigger
      const frameK = order.filter(([, s]) => s >= 1).map(([k]) => k).pop();
      for (const [k, s] of order) {
        if (s >= 1 && k !== frameK) continue;
        const op = s >= 1 ? 1 : smooth(0.05, 0.3, s);
        if (op <= 0.003) continue;
        if (s >= 1) {
          ctx.save(); ctx.translate(W / 2, H / 2); ctx.globalAlpha = op; ctx._s = s;
          try { L[k].draw(ctx, base * s, t, op, { W, H }); } catch (e) { /* keep drawing the others */ }
          ctx.restore(); ctx.globalAlpha = 1; continue;
        }
        // a smaller scene in the middle: draw it off-screen, then fade its edges into a soft circle
        if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 1; octx.clearRect(0, 0, off.width, off.height);
        octx.setTransform(dpr, 0, 0, dpr, W / 2 * dpr, H / 2 * dpr); octx._s = s;
        try { L[k].draw(octx, base * s, t, 1, { W, H }); } catch (e) { /* keep going */ }
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'destination-in';
        const r0 = base * s * dpr, m = octx.createRadialGradient(W / 2 * dpr, H / 2 * dpr, r0 * .95, W / 2 * dpr, H / 2 * dpr, r0 * 1.7);
        m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
        octx.fillStyle = m; octx.fillRect(0, 0, off.width, off.height); octx.globalCompositeOperation = 'source-over';
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = op; ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      requestAnimationFrame(frame);
    }
    function setZ(v, keepAnim) {
      if (!keepAnim) anim = null;
      z = Math.max(0, Math.min(L.length - 1, v));
      if (cfg.slider) cfg.slider.value = Math.round(z * 100);
      const lv = Math.round(z);
      if (lv !== last) { last = lv; maxSeen = Math.max(maxSeen, lv); cfg.onLevel && cfg.onLevel(lv, maxSeen); }
    }
    function animateTo(target, speed = 1.5, done) { anim = { target: Math.max(0, Math.min(L.length - 1, target)), speed, done }; }
    if (cfg.slider) { cfg.slider.max = (L.length - 1) * 100; cfg.slider.addEventListener('input', e => setZ(+e.target.value / 100)); }
    cv.addEventListener('wheel', e => { e.preventDefault(); setZ(z + dir * e.deltaY * 0.0018); }, { passive: false });
    // pinch to zoom on tablets
    const pts = new Map(); let pinch = null;
    cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); });
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) setZ(z - dir * Math.log(d / pinch) / Math.log(F) * 1.5); pinch = d; e.preventDefault(); }
    });
    const up = e => { pts.delete(e.pointerId); pinch = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.style.touchAction = 'none';
    requestAnimationFrame(frame);
    setZ(0);
    return { setZ, animateTo, get z() { return z; }, get animating() { return !!anim; }, stop() { anim = null; } };
  }
  zoomer.rng = rng; zoomer.glow = glow; zoomer.stars = stars; zoomer.drawStars = drawStars;
  Kids.zoomer = zoomer;
})();
