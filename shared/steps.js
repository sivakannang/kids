/* =========================================================
   The lesson page, course path and readiness check for "Ready for Class 1".
   Needs kids.js, little.js and steps-data.js. In a page: Steps.lesson('letters'), Steps.course() or Steps.check().
   Progress is kept per child in "ready.progress": { stepId: [stars for each set, 0 to 3] }.
   ========================================================= */
(function () {
  const $ = s => document.querySelector(s), K = Kids, D = window.StepData, NICK = K.nick, ROUND = 8;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const spoken = t => t.replace(/<br>/g, ' ').replace(/<[^>]+>|_+/g, '');
  const progress = () => K.store.get('ready.progress', {});
  const starsFor = (id, i) => (progress()[id] || [])[i] || 0;
  const stars = n => '⭐'.repeat(n) + '☆'.repeat(3 - n);
  const setDone = (s, i) => starsFor(s.id, i) >= 2, stepDone = s => s.sets.every((_, i) => setDone(s, i));
  const say = (t, good) => { $('#bubble').textContent = t; $('#bubble').classList.toggle('done', !!good); };
  const mascot = '<section class="card no-print"><div class="mascot"><span class="bird">🐦</span><div class="bubble" id="bubble"></div></div></section>';

  /* ---------- one question; done(firstTry) when it is finished. In a test there is one try and no help. ---------- */
  function ask(box, q, done, test) {
    let first = true, over = false;
    box.innerHTML = `<div>${q.show || ''}</div>${q.order ? `<div class="made ${q.joined ? '' : 'l'}"></div>` : ''}<div class="ans"></div>
      <div class="row"><button class="btn purple" data-a="again">🔊 Say it again</button>${test || !q.read ? '' : '<button class="btn" data-a="help">🆘 Read it to me</button>'}</div>`;
    const ans = box.querySelector('.ans');
    const tell = () => { say(q.tell + (q.hear ? ' 👂' : '')); Little.sayList([q.tell, ...(q.hear || [])], .8); };
    const finish = b => { over = true; if (b) b.classList.add(test ? 'sel' : 'right'); if (test) { K.sfx.pop(); return setTimeout(() => done(first), 350); }
      if (first) K.addStar(); K.sfx.yay(); const c = Little.cheer(); say(`${c} ${q.yay}`, true); Little.sayList([c, spoken(q.yay)], .8); done(first); };
    if (q.order) {
      const made = [], out = box.querySelector('.made');
      let tiles = K.shuffle(q.order); for (let i = 0; i < 9 && tiles.join() === q.order.join(); i++) tiles = K.shuffle(q.order);
      tiles.forEach(t => { const b = document.createElement('button'); b.textContent = t; if (!q.joined) b.className = 'l';
        b.addEventListener('click', () => { if (over) return;
          if (t !== q.order[made.length]) { first = false; K.sfx.oops(); say(made.length ? `What comes after "${made[made.length - 1]}"? Try another one!` : 'Which one comes first? Try another one!'); return; }
          made.push(t); b.classList.add('gone'); K.sfx.pop(); out.textContent = made.join(q.joined ? '' : ' '); if (made.length === q.order.length) finish(); });
        ans.appendChild(b); });
    } else q.choices.forEach(c => { const b = document.createElement('button'); b.className = c.p ? 'p' : c.t.length > 9 ? 'l' : ''; b.textContent = c.p || c.t;
      b.addEventListener('click', () => { if (over || b.disabled) return;
        if (c.ok) return finish(b);
        first = false; if (test) { over = true; K.sfx.pop(); b.classList.add('sel'); return setTimeout(() => done(false), 350); }
        b.classList.add('wrong'); b.disabled = true; K.sfx.oops(); say('Good try! Look again. 👀'); Little.say('Good try! Look again.'); });
      ans.appendChild(b); });
    box.querySelector('[data-a=again]').addEventListener('click', tell);
    const h = box.querySelector('[data-a=help]'); if (h) h.addEventListener('click', () => { first = false; Little.say(spoken(q.read), .7); });
    tell();
  }

  /* ---------- a lesson: Read, Practise, Quick Read ---------- */
  function lesson(id) {
    const S = D.byId(id), n = D.STEPS.indexOf(S);
    document.title = S.name;
    let si = S.sets.findIndex((_, i) => !setDone(S, i)); if (si < 0) si = 0;
    let ci = 0, tab = 'read', timer = null; const read = new Set();
    $('[data-steps]').innerHTML = `<nav class="tabs"><button class="tab active" data-tab="read">📖 Read</button><button class="tab" data-tab="play">🎮 Practise</button>${S.quick ? '<button class="tab" data-tab="quick">⚡ Quick Read</button>' : ''}</nav>
      <main class="page">${mascot}<section class="card" id="setCard"><div class="sets" id="sets"></div><div class="tip" id="tip"></div></section><section class="card" id="stage"></section>
      <div class="row"><a class="btn" href="../index.html">🎒 All steps</a>${D.STEPS[n + 1] ? `<a class="btn orange" href="../${D.STEPS[n + 1].id}/index.html">Next step: ${D.STEPS[n + 1].name} ➡️</a>` : '<a class="btn orange" href="../check/index.html">✅ Am I ready?</a>'}</div></main>`;
    const stage = $('#stage'), set = () => S.sets[si];
    const drawSets = () => { $('#sets').innerHTML = ''; S.sets.forEach((x, i) => { const b = document.createElement('button'); b.className = i === si ? 'on' : ''; b.innerHTML = `${esc(x.name)}<small>${stars(starsFor(id, i))}</small>`;
      b.addEventListener('click', () => { si = i; ci = 0; K.sfx.pop(); open(); }); $('#sets').appendChild(b); }); $('#tip').textContent = '💡 ' + set().tip; };

    function showRead() {
      const c = set().cards[ci], long = c.w.includes(' ') || c.story, sayC = () => Little.sayList([c.say || c.w, ...(c.s && !c.say ? [c.s] : [])], .75);
      // letters of a short word can be tapped for their sounds; words of a sentence can be tapped too
      const text = c.story || long ? c.w.split('<br>').map(l => l.split(' ').map(w => `<span class="tw">${esc(w)}</span>`).join(' ')).join('<br>')
        : [...c.w].map(l => `<i class="${'aeiou'.includes(l) ? 'v' : ''}">${l}</i>`).join('');
      const k = `${si}:${ci}`, own = !set().autoSay;
      stage.innerHTML = `<div class="rd"><div class="pic" ${own ? 'hidden' : ''}>${c.pic}</div><div class="word ${c.story ? 'story' : long ? 'long' : ''}">${text}</div><div class="sen">${c.s && !c.l ? esc(c.s) : c.l ? `<b>${c.s[0] === c.l ? c.l : ''}</b>${c.s[0] === c.l ? c.s.slice(1) : c.s}` : ''}</div><div class="note">${c.note || ''}</div>
        <div class="row">${own ? '<button class="btn" data-a="pic">🖼️ Show the picture</button>' : ''}<button class="btn big purple" data-a="hear">🔊 Hear it</button><button class="btn big green saidit" data-a="done" ${read.has(k) ? 'disabled' : ''}>${set().act ? '🤸 I read it and did it!' : '🎤 I read it!'}</button></div>
        <div class="navrow"><button class="btn orange" data-a="prev">⬅️</button><span class="hint">${ci + 1} / ${set().cards.length}</span><button class="btn orange" data-a="next">➡️</button></div></div>`;
      const a = x => stage.querySelector(`[data-a=${x}]`), step = d => { ci = (ci + d + set().cards.length) % set().cards.length; showRead(); };
      stage.querySelectorAll('.tw').forEach(e => e.addEventListener('click', () => Little.say(e.textContent, .7)));
      if (!c.l) stage.querySelectorAll('.word i').forEach(e => e.addEventListener('click', () => { const s = Little.SOUND[e.textContent.toLowerCase()]; if (s) Little.say(s, .7); }));
      if (a('pic')) a('pic').addEventListener('click', e => { stage.querySelector('.pic').hidden = false; e.currentTarget.hidden = true; K.sfx.pop(); });
      a('hear').addEventListener('click', sayC); a('prev').addEventListener('click', () => step(-1)); a('next').addEventListener('click', () => step(1));
      Little.saidIt(a('done'), ch => { read.add(k); a('done').disabled = true; stage.querySelector('.pic').hidden = false; say(`${ch} You read it! 🎉`, true); });
      if (own) { say(c.story ? 'Read the story by yourself. Tap a word if you are stuck. 📖' : set().act ? 'Read the word, then DO it! 🤸' : 'You try first! Read it, then tap Hear it to check. 👀'); try { speechSynthesis.cancel(); } catch {} }
      else { say(c.l ? `This is ${c.l.toUpperCase()}, like in ${c.s}!` : `${c.w}: ${c.s}`); sayC(); }
    }

    function showPlay() {
      const qs = D.round(set(), ROUND); let i = 0, right = 0; const res = [];
      const next = () => {
        if (i >= qs.length) return end();
        stage.innerHTML = `<div class="dots">${qs.map((_, k) => `<span class="${k < res.length ? (res[k] ? 'ok' : 'cur') : ''}"></span>`).join('')}</div><div id="qbox"></div><div class="row"><button class="btn big orange" id="qnext" hidden>Next ➡️</button></div>`;
        $('#qnext').addEventListener('click', () => { K.sfx.pop(); next(); });
        ask($('#qbox'), qs[i++], f => { res.push(f); if (f) right++; $('#qnext').hidden = false; $('#qnext').textContent = i >= qs.length ? '🏁 Finish' : 'Next ➡️'; });
      };
      const end = () => {
        const st = right >= qs.length - 1 ? 3 : right >= qs.length * .7 ? 2 : 1, p = progress(); p[id] = p[id] || [];
        const better = st > (p[id][si] || 0); if (better) { p[id][si] = st; K.store.set('ready.progress', p); } drawSets();
        const m = st === 3 ? `Fantastic, ${NICK}!` : st === 2 ? `Very good, ${NICK}!` : `Good trying, ${NICK}! Let us read the words again.`;
        stage.innerHTML = `<div class="rd"><div class="pic">${stars(st)}</div><div class="q-text">${right} of ${qs.length} right the first time</div><div class="row"><button class="btn big purple" id="again">🔁 Play again</button>${st === 1 ? '<button class="btn big orange" id="go">📖 Read the cards</button>' : si < S.sets.length - 1 ? `<button class="btn big orange" id="go">Next: ${esc(S.sets[si + 1].name)} ➡️</button>` : ''}</div></div>`;
        say(m, true); Little.say(m); if (st >= 2) K.confetti(); if (better && stepDone(S)) K.banner(`🏆 Step ${n + 1} done: ${S.name}!`);
        $('#again').addEventListener('click', () => { K.sfx.pop(); showPlay(); });
        if ($('#go')) $('#go').addEventListener('click', () => { K.sfx.pop(); if (st > 1) { si++; } ci = 0; setTab('read'); });
      };
      next();
    }

    // one minute: the child reads aloud, a grown-up (or the child) taps "Got it" or "Skip"
    function showQuick() {
      const best = K.store.get(`ready.quick.${id}`, 0), unit = id === 'letters' ? 'letters' : 'words';
      stage.innerHTML = `<div class="rd"><div class="q-text">How many ${unit} can you read in 1 minute?</div><p class="note">Read each one ALOUD, without spelling it. A grown-up listens and taps ✅.</p><div class="qstats"><span>🏅 Best: ${best}</span></div><div class="row"><button class="btn big green" id="qgo">⚡ Start!</button></div></div>`;
      say(`Ready, ${NICK}? Look at it and say it straight away! ⚡`);
      $('#qgo').addEventListener('click', () => {
        let list = K.shuffle(S.quick.split(' ')), i = 0, got = 0, left = 60; const hard = [];
        stage.innerHTML = '<div class="qstats"><span id="ql">⏱️ 60</span><span id="qg">✅ 0</span></div><div class="quick" id="qw"></div><div class="row"><button class="btn big green" id="ok">✅ Got it!</button><button class="btn big orange" id="skip">⏭️ Skip</button></div>';
        const word = () => { if (i >= list.length) { const l = list[i - 1]; list = K.shuffle(S.quick.split(' ')); if (list[0] === l) list.push(list.shift()); i = 0; } $('#qw').textContent = list[i]; };
        $('#ok').addEventListener('click', () => { got++; $('#qg').textContent = '✅ ' + got; K.sfx.pop(); i++; word(); });
        $('#skip').addEventListener('click', () => { if (!hard.includes(list[i])) hard.push(list[i]); Little.say(list[i]); i++; word(); });
        word(); clearInterval(timer);
        timer = setInterval(() => { left--; if ($('#ql')) $('#ql').textContent = '⏱️ ' + left; if (left > 0) return;
          clearInterval(timer); const nb = got > best; if (nb) { K.store.set(`ready.quick.${id}`, got); K.confetti(); } if (got) K.addStar(); K.sfx.yay();
          stage.innerHTML = `<div class="rd"><div class="pic">⚡</div><div class="q-text">${got} ${unit} in 1 minute!${nb && best ? ' A new best! 🏅' : ''}</div>${hard.length ? `<p class="note">Practise these (tap to hear):</p><div class="word long">${hard.map(h => `<span class="tw">${h}</span>`).join(' &nbsp; ')}</div>` : ''}<div class="row"><button class="btn big green" id="qa">🔁 Try again</button></div></div>`;
          stage.querySelectorAll('.tw').forEach(e => e.addEventListener('click', () => Little.say(e.textContent, .7)));
          const m = `${Little.cheer()} You read ${got}!`; say(m, true); Little.say(m); $('#qa').addEventListener('click', showQuick); }, 1000);
      });
    }
    function open() { clearInterval(timer); drawSets(); $('#setCard').hidden = tab === 'quick'; ({ read: showRead, play: showPlay, quick: showQuick })[tab](); }
    function setTab(t) { tab = t; document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x.dataset.tab === t)); open(); }
    document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => { K.sfx.pop(); setTab(b.dataset.tab); }));
    open();
  }

  /* ---------- the course path ---------- */
  function course() {
    const cur = D.STEPS.find(s => !stepDone(s)), done = D.STEPS.filter(stepDone).length;
    $('[data-steps]').innerHTML = `<main class="page">${mascot}<section class="path">${D.STEPS.map((s, i) => { const d = s.sets.filter((_, k) => setDone(s, k)).length;
      return `<a class="stepc ${s === cur ? 'now' : ''} ${stepDone(s) ? 'done' : ''}" href="${s.id}/index.html"><span class="num">${stepDone(s) ? '✓' : i + 1}</span><span class="e">${s.e}</span><span><b>${s.name}</b><small>${s.about}</small></span><span class="st">${s === cur ? '👉 Go!<br>' : ''}${d} / ${s.sets.length} sets</span></a>`; }).join('')}
      <a class="stepc" href="check/index.html"><span class="num">🏁</span><span class="e">✅</span><span><b>Am I Ready?</b><small>A short check of all 8 steps, with a report for grown-ups</small></span></a></section></main>`;
    say(!cur ? `🏆 All 8 steps done, ${NICK}! Try "Am I Ready?"` : done ? `${done} ${done > 1 ? 'steps' : 'step'} done, ${NICK}! Next is ${cur.name}.` : `Hi ${NICK}! Let's get ready for Class 1. Start with step 1!`);
  }

  /* ---------- the readiness check ---------- */
  function check() {
    const root = $('[data-steps]'), PER = 3;
    const old = K.store.get('ready.check', null);
    root.innerHTML = `<main class="page">${mascot}<section class="card" id="stage"></section></main>`;
    const stage = $('#stage');
    const level = r => r[1] === 0 ? ['⬜', 'Not checked'] : r[0] === r[1] ? ['🟢', 'Strong'] : r[0] * 2 > r[1] ? ['🟡', 'Nearly there'] : ['🟠', 'Practise this'];
    function report(rec) {
      const next = D.STEPS.find(s => { const r = rec.r[s.id]; return r[1] && r[0] < r[1]; }), strong = D.STEPS.filter(s => rec.r[s.id][1] && rec.r[s.id][0] === rec.r[s.id][1]).length;
      stage.innerHTML = `<h2 style="margin:0">📋 ${esc(K.name)}'s report</h2><p class="note">${new Date(rec.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} · ${strong} of ${D.STEPS.length} steps strong</p>
        <table class="rep"><tr><th>Step</th><th>What a child ready for Class 1 does</th><th>Right</th><th></th></tr>${D.STEPS.map((s, i) => { const r = rec.r[s.id], l = level(r); return `<tr><td>${i + 1}. <a href="../${s.id}/index.html">${s.name}</a></td><td>${s.goal}</td><td>${r[1] ? `${r[0]}/${r[1]}` : '–'}</td><td>${l[0]} ${l[1]}</td></tr>`; }).join('')}</table>
        <p><b>For grown-ups:</b> ${next ? `practise <a href="../${next.id}/index.html">${next.name}</a> next, 10 minutes a day, then check again in a week.` : 'every step checked looks strong. Keep reading little books together!'} This is a quick look with only ${PER} questions a step, so a lucky or tired tap can change it. It is not a school test. Also listen to your child read aloud: a game cannot hear that.</p>
        <div class="row"><button class="btn big green" id="go">✅ Check again</button><button class="btn purple" id="pr">🖨️ Print</button><a class="btn" href="../index.html">🎒 All steps</a></div>`;
      $('#go').addEventListener('click', run); $('#pr').addEventListener('click', () => print());
    }
    function run() {
      const list = D.STEPS.flatMap(s => { // choice questions only, from different sets of the step
        const out = []; for (const x of K.shuffle(s.sets).concat(s.sets)) { if (out.length >= PER) break; const q = D.round(x, 6).find(v => !v.order); if (q) out.push({ id: s.id, q }); } return out; });
      const rec = { at: Date.now(), r: Object.fromEntries(D.STEPS.map(s => [s.id, [0, 0]])) }; let i = 0;
      const finish = () => { if (!i) return course0(); K.store.set('ready.check', rec); K.addStar(); K.confetti(); K.sfx.yay(); report(rec); const m = `Well done, ${NICK}! You finished the check. I am proud of you!`; say(m, true); Little.say(m); };
      const next = () => { if (i >= list.length) return finish(); const { id, q } = list[i];
        stage.innerHTML = `<p class="note center" style="text-align:center;margin:0">Question ${i + 1} of ${list.length}</p><div id="qbox"></div><div class="row"><button class="btn" id="stop">🛑 Stop here</button></div>`;
        $('#stop').addEventListener('click', finish); ask($('#qbox'), q, ok => { rec.r[id][1]++; if (ok) rec.r[id][0]++; i++; next(); }, true); };
      next();
    }
    function course0() {
      stage.innerHTML = `<div class="rd"><div class="pic">🎒✅</div><div class="q-text">Are you ready for Class 1?</div><p class="note">${D.STEPS.length * PER} little questions, about 5 minutes. One try each, no hurry. A grown-up can sit beside you, but no helping!</p><div class="row"><button class="btn big green" id="go">▶️ Start</button></div></div>`;
      say(`Do your best, ${NICK}! Every answer helps us know what to play next. 💖`); $('#go').addEventListener('click', run);
    }
    if (old) { report(old); say(`This is your last report, ${NICK}. Do you want to check again?`); } else course0();
  }
  window.Steps = { lesson, course, check, stepDone, next: () => D.STEPS.find(s => !stepDone(s)) };
})();
