/* =========================================================
   "Ready for Class 1": the words, sentences and questions for every step.
   What a child finishing UKG / Senior KG should know before 1st standard.
   Used by shared/steps.js (the lesson pages in ready/) and by the readiness check.

   A step  = { id, e, name, about, goal, sets: [...] }
   A set   = { name, tip, cards: [...], ask: [makers], items? }   items: practise with these instead of the cards
   A card  = { w: text to read, pic, s?: sentence, note?, say?: what the voice says }
   A maker = (card, set) => question, or null if it does not fit this card
   question = { tell: spoken instruction, show?: html, hear?: [spoken], choices: [{ t: text | p: picture, ok }] , order?: [tiles], yay, read?: text the Help button reads }
   Rule: when the child has to READ something, `hear` is left out, so the voice never gives the answer away.
   ========================================================= */
(function () {
  const R = Kids.rand, mix = Kids.shuffle, PH = Kids.phonics;
  const pickN = (list, n) => mix(list).slice(0, n);
  const uniq = (list, f) => list.filter((x, i) => list.findIndex(y => f(y) === f(x)) === i);
  // wrong answers from the same set, never with the same text or the same picture as the right one
  const others = (card, set, n = 2) => pickN(uniq(set.cards.filter(c => c.w !== card.w && c.pic !== card.pic), c => c.w), n);
  const opt = (good, bad, f) => mix([{ ...f(good), ok: true }, ...bad.map(b => ({ ...f(b), ok: false }))]);
  const T = x => ({ t: x }), P = x => ({ p: x });
  const big = x => `<div class="q-text">${x}</div>`, pic = x => `<div class="q-pic">${x}</div>`;
  const words = (str, f) => str.trim().split(/\s*\|\s*/).map(x => { const [w, p, s] = x.split('~').map(y => y && y.trim()); return f ? f(w, p, s) : { w, pic: p, s }; });

  /* ---------- makers used by many steps ---------- */
  const hearFindWord = (c, set) => ({ tell: 'Listen. Tap the word you hear.', hear: [c.say || c.w], choices: opt(c, others(c, set), x => T(x.w)), yay: `That says "${c.w}"!` });
  const picToWord = (c, set) => ({ tell: 'Look at the picture. Tap the right word.', show: pic(c.pic), choices: opt(c, others(c, set), x => T(x.w)), yay: `Yes, "${c.w}"!`, read: c.w });
  const wordToPic = (c, set) => ({ tell: 'Read the word. Tap the right picture.', show: big(c.w), choices: opt(c, others(c, set), x => P(x.pic)), yay: `You read "${c.w}"!`, read: c.w });
  const spell = c => ({ tell: 'Make the word. Tap the letters in order.', show: pic(c.pic), hear: [c.w], order: c.w.split(''), joined: true, yay: `${c.w.split('').join(' - ')}: "${c.w}"!`, read: c.w });
  const VOWEL = 'aeiou';
  const missingLetter = c => {
    const i = [...c.w].findIndex(ch => VOWEL.includes(ch)); if (i < 0) return null;
    return { tell: 'One letter is missing. Which letter?', show: pic(c.pic) + big(c.w.slice(0, i) + '<u>?</u>' + c.w.slice(i + 1)), hear: [c.w],
      choices: opt(c.w[i], pickN([...VOWEL].filter(v => v !== c.w[i]), 2), T), yay: `${c.w}!`, read: c.w };
  };
  // the sentence with its key word (k) taken out; the picture decides the answer
  const gap = (c, set) => c.k && ({ tell: 'Look at the picture. Which word is missing?', show: pic(c.pic) + big(c.w.replace(new RegExp(`\\b${c.k}\\b`), '<u>?</u>')),
    choices: opt(c.k, pickN([...new Set(set.cards.map(x => x.k))].filter(k => k && k !== c.k && !c.w.includes(k)), 2), T), yay: c.w, read: c.w });
  const orderWords = c => ({ tell: 'Make the sentence. Tap the words in order.', show: pic(c.pic), order: c.w.split(' '), yay: c.w, read: c.w });
  const readPic = (c, set) => ({ tell: 'Read the sentence. Tap the right picture.', show: big(c.w), choices: opt(c, others(c, set), x => P(x.pic)), yay: `You read: "${c.w}"`, read: c.w });
  // ready-made questions: { show, a: right answer, x: [wrong answers], yay }
  const given = c => ({ tell: c.tell || 'Which word is right?', show: (c.pic ? pic(c.pic) : '') + big(c.show), choices: opt(c.a, c.x, T), yay: c.yay || c.show.replace('___', c.a), read: c.show.replace('___', 'blank') });
  const Q = (p, show, a, x, tell) => ({ pic: p, show, a, x: x.split(' '), tell });

  /* ---------- 1. letters ---------- */
  const ABC = [...'abcdefghijklmnopqrstuvwxyz'];
  const L = l => ({ w: l.toUpperCase() + l, l, pic: PH[l][2], s: PH[l][1], say: `${l.toUpperCase()}. ${l.toUpperCase()} says ${PH[l][0]}. ${PH[l][1]}.` });
  const letterSet = (name, ls, tip, look) => ({ name, tip, autoSay: true, cards: [...ls].map(L), ask: [
    (c, s) => ({ tell: `Find the letter ${c.l.toUpperCase()}.`, choices: opt(c.l, pickN([...ls].filter(x => x !== c.l), 2), x => T(x === 'l' ? 'L' : x === 'i' ? 'i' : R(2) ? x.toUpperCase() : x)), /* big I and small l look the same */ yay: `That is ${c.l.toUpperCase()}!`, read: c.l.toUpperCase() }),
    c => ({ tell: 'Look at the big letter. Tap its small letter.', show: big(c.l.toUpperCase()), choices: opt(c.l, pickN([...(look || ls)].filter(x => x !== c.l), 2), T), yay: `Big ${c.l.toUpperCase()}, small ${c.l}!`, read: c.l.toUpperCase() }),
    c => ({ tell: 'Look at the small letter. Tap its big letter.', show: big(c.l), choices: opt(c.l, pickN([...(look || ls)].filter(x => x !== c.l), 2), x => T(x.toUpperCase())), yay: `Small ${c.l}, big ${c.l.toUpperCase()}!`, read: c.l.toUpperCase() }),
    c => c.l === 'x' ? null : ({ tell: `${PH[c.l][1]}. Which letter does it start with?`, show: pic(c.pic), choices: opt(c.l, pickN([...ls].filter(x => x !== c.l && !(x + c.l === 'ck' || x + c.l === 'kc')), 2), T), yay: `${PH[c.l][1]} starts with ${c.l.toUpperCase()}!`, read: PH[c.l][1] }),
    c => { const i = ABC.indexOf(c.l); if (i < 2) return null; return { tell: 'Which letter comes next?', show: big(`${ABC[i - 2].toUpperCase()} &nbsp; ${ABC[i - 1].toUpperCase()} &nbsp; <u>?</u>`), choices: opt(c.l, pickN(ABC.filter(x => x !== c.l), 2), x => T(x.toUpperCase())), yay: `${ABC[i - 2]}, ${ABC[i - 1]}, ${c.l}!`.toUpperCase(), read: `${ABC[i - 2]}, ${ABC[i - 1]}`.toUpperCase() }; },
  ] });

  /* ---------- 2. two-letter words ---------- */
  const twoAsk = [hearFindWord, c => c.q && given(c.q), hearFindWord, c => c.q && given(c.q)];
  const W2 = (w, p, s, a, x) => ({ w, pic: p, s, say: `${w}. ${s}`, q: a && Q(p, a, w, x) });

  /* ---------- 3 and 4. words with pictures ---------- */
  const wordAsk = [picToWord, wordToPic, missingLetter, wordToPic, spell, hearFindWord];

  /* the parents' own Class 1 word list (english/class-1-basics/common-words): read these at a glance */
  const COMMON2 = 'is am we he me be in at to on it up no go or as do if';
  const COMMON3 = 'mom dad boy son bed cat dog pen bag run sit can may see egg tea for day let put new red big sun get ask sad fun out own all';
  const COMMON4 = 'girl rice cake milk home that have just very book door time need like food good make play help read walk work glad kind calm warm fast blue long here many some take give keep even also tree rain wind bird look';
  const glance = { name: '', tip: 'Do not spell these. Look, and say the whole word!', ask: twoAsk };

  /* ---------- 5. one and many ---------- */
  const N = (one, many, p) => ({ w: `one ${one}, two ${many}`, one, many, pic: p, say: `One ${one}. Two ${many}.` });
  const show3 = p => `${p} ${p} ${p}`;
  const manyAsk = [
    (c, s) => ({ tell: 'How many? Tap the right word.', show: pic(show3(c.pic)), choices: mix([{ t: c.many, ok: true }, { t: c.one, ok: false }]), yay: `Many: ${c.many}!`, read: `${c.one}, or ${c.many}?` }),
    c => ({ tell: 'How many? Tap the right word.', show: pic(c.pic), choices: mix([{ t: c.one, ok: true }, { t: c.many, ok: false }]), yay: `Just one: ${c.one}!`, read: `${c.one}, or ${c.many}?` }),
    c => ({ tell: 'Read the word. Tap the right picture.', show: big(c.many), choices: mix([{ p: show3(c.pic), ok: true }, { p: c.pic, ok: false }]), yay: `${c.many} means more than one!`, read: c.many }),
    (c, s) => ({ tell: 'Finish it.', show: big(`one ${c.one}, two <u>?</u>`), choices: opt(c.many, [c.one, others(c, s, 1)[0].many], T), yay: `One ${c.one}, two ${c.many}!`, read: `One ${c.one}, two what?` }),
  ];

  /* ---------- 7. action words ---------- */
  const actAsk = [picToWord, wordToPic, hearFindWord, wordToPic];

  /* ---------- 8. stories to read alone ---------- */
  const story = (name, p, lines, qs) => ({ w: lines.join('<br>'), pic: p, title: name, say: lines.join(' '), story: true, qs });
  const STORIES = [
    story('My Pet', '🐶', ['I have a dog.', 'His name is Max.', 'Max can run fast.', 'He likes to eat meat.'], [['What is the pet?', 'a dog', 'a cat|a hen'], ['What is his name?', 'Max', 'Sam|Tom'], ['What can Max do?', 'run fast', 'fly high|read a book']]),
    story('At the Park', '🛝', ['Anu goes to the park.', 'She has a red ball.', 'Anu and Ravi play.', 'They are happy.'], [['Where does Anu go?', 'to the park', 'to the shop|to bed'], ['What colour is the ball?', 'red', 'blue|green'], ['Who plays with Anu?', 'Ravi', 'Max|a cow']]),
    story('A Wet Day', '🌧️', ['It is a wet day.', 'Ben has a big umbrella.', 'A frog jumps in the mud.', 'Ben and the frog have fun.'], [['How is the day?', 'wet', 'hot|dry'], ['What does Ben have?', 'an umbrella', 'a kite|a cup'], ['Where does the frog jump?', 'in the mud', 'on the bed|in a box']]),
    story('Good Night', '🌙', ['The sun goes down.', 'The moon is in the sky.', 'Mum reads me a book.', 'I go to sleep in my bed.'], [['What goes down?', 'the sun', 'the bus|the cat'], ['Who reads the book?', 'Mum', 'the moon|a dog'], ['Where do I sleep?', 'in my bed', 'in the van|on a tree']]),
    story('My Day', '🌅', ['I wake up in the morning.', 'I eat rice and egg.', 'Appa takes me to school.', 'We read, jump and run.', 'Amma picks me up.', 'I say good night!'], [['Who takes me to school?', 'Appa', 'Amma|a bird'], ['What do I eat?', 'rice and egg', 'a cake|a mango'], ['Who picks me up?', 'Amma', 'Appa|my teacher']]),
  ];

  const STEPS = [
    { id: 'letters', e: '🔤', name: 'Know My Letters', about: 'Big and small letters, their sounds, and the ones that look alike', quick: [...mix(ABC), ...mix(ABC).map(l => l.toUpperCase())].join(' '), goal: 'names all 26 letters, matches big and small, and knows the sound each one makes', sets: [
      letterSet('A to G', 'abcdefg', 'Say the letter, its sound, and the picture.'), letterSet('H to N', 'hijklmn', 'Say the letter, its sound, and the picture.'),
      letterSet('O to U', 'opqrstu', 'Say the letter, its sound, and the picture.'), letterSet('V to Z', 'vwxyz', 'Only five more!'),
      letterSet('Look-alikes', 'bdpqmnwuhr', 'b and d, p and q, m and w: look carefully which way they face!', 'bdpqmnwuhr'), letterSet('All of A to Z', ABC.join(''), 'Every letter, mixed up.') ] },

    { id: 'two-letters', e: '✌️', name: '2-Letter Words', about: 'at, in, on, up, he, we… the little words in every sentence', quick: COMMON2, goal: 'reads common 2-letter words without sounding them out', sets: [
      { name: 'at in on up', tip: 'Push the two sounds together.', ask: twoAsk, cards: [
        W2('at', '🏫', 'We are at school.', 'We are ___ school.', 'up it'), W2('in', '🐱📦', 'The cat is in the box.', 'The cat is ___ the box.', 'up it'), W2('on', '📖🪑', 'The book is on the chair.', 'The book is ___ the chair.', 'it is'),
        W2('up', '🧗', 'I go up the hill.', 'I climb ___ the hill.', 'is it'), W2('it', '⚽', 'I like it.', 'This is my ball. I like ___.', 'on at'), W2('is', '☀️', 'The sun is hot.', 'The sun ___ hot.', 'in up'), W2('an', '🍎', 'I have an apple.', 'I have ___ apple.', 'at up'), W2('am', '😊', 'I am happy.', 'I ___ happy.', 'is at') ] },
      { name: 'he me we go', tip: 'These end with a long sound: he, me, we. And go, no, so.', ask: twoAsk, cards: [
        W2('he', '👦', 'He is my friend.', 'This is Ravi and ___ is a boy.', 'go so'), W2('me', '🎁', 'Give it to me.', 'The gift is for ___.', 'go he'), W2('we', '👧👦', 'We are friends.', 'You and I play, and ___ are friends.', 'me go'), W2('be', '🤫', 'Please be quiet.', 'Please ___ quiet.', 'we so'),
        W2('go', '🚌', 'We go by bus.', 'We ___ to school.', 'so he'), W2('no', '🙅', 'No, thank you.', 'Can a fish walk? Oh ___!', 'go me'), W2('so', '🥵', 'It is so hot!', 'It is ___ hot today!', 'go we'), W2('by', '🚂', 'I go by train.', 'I go ___ train.', 'he so') ] },
      { name: 'my to do us', tip: 'Tricky little words. Learn them by looking.', ask: twoAsk, cards: [
        W2('my', '🎒', 'This is my bag.', 'I have a bag. It is ___ bag.', 'us to'), W2('to', '🏞️', 'I go to the park.', 'I go ___ the park.', 'my us'), W2('do', '🧩', 'I can do it.', 'I can ___ it!', 'my of'), W2('us', '👨‍👩‍👧', 'Come with us.', 'We are going. Come with ___.', 'my do'),
        W2('of', '🥛', 'A cup of milk.', 'A cup ___ milk.', 'do us'), W2('or', '🍎🍌', 'An apple or a banana?', 'Do you want an apple ___ a banana?', 'us do'), W2('if', '☔', 'Take it if it rains.', 'Take an umbrella ___ it rains.', 'us my'), W2('as', '🐘', 'As big as an elephant!', 'It is ___ big as an elephant!', 'do us') ] } ] },

    { id: 'three-letters', e: '🐱', name: '3-Letter Words', about: 'cat, bed, pig, dog, sun: read and spell with every vowel', quick: COMMON3, goal: 'sounds out and spells short words with a, e, i, o and u', sets: [
      { name: 'a: cat', tip: 'The middle sound is "a", like in apple.', ask: wordAsk, cards: words('cat~🐱~The cat is soft. | hat~🎩~I have a hat. | bat~🦇~The bat can fly. | map~🗺️~Look at the map. | van~🚐~The van is big. | bag~🎒~My bag is full. | can~🥫~The can is red. | ant~🐜~The ant is small.') },
      { name: 'e: bed', tip: 'The middle sound is "e", like in egg.', ask: wordAsk, cards: words('bed~🛏️~I sleep in my bed. | hen~🐔~The hen has an egg. | pen~🖊️~I have a red pen. | net~🥅~The ball is in the net. | web~🕸️~The web is on the tree. | leg~🦵~I have two legs. | ten~🔟~I can count to ten. | egg~🥚~I eat an egg.') },
      { name: 'i: pig', tip: 'The middle sound is "i", like in igloo.', ask: wordAsk, cards: words('pig~🐷~The pig is in the mud. | lip~👄~This is my lip. | bin~🗑️~Put it in the bin. | pin~📌~The pin is red. | six~6️⃣~I am six. | zip~🤐~Zip your bag. | dig~⛏️~I dig in the sand. | kid~🧒~The kid is happy.') },
      { name: 'o: dog', tip: 'The middle sound is "o", like in octopus.', ask: wordAsk, cards: words('dog~🐶~The dog can run. | fox~🦊~The fox is red. | box~📦~It is in the box. | log~🪵~The frog is on the log. | pot~🍲~The pot is hot. | mop~🧹~I mop the floor. | top~🔝~I am at the top. | hot~🔥~It is hot!') },
      { name: 'u: sun', tip: 'The middle sound is "u", like in umbrella.', ask: wordAsk, cards: words('sun~☀️~The sun is hot. | bus~🚌~I go by bus. | cup~☕~The cup is hot. | bug~🐛~The bug is green. | nut~🥜~I like the nut. | hut~🛖~He is in the hut. | tub~🛁~I sit in the tub. | run~🏃~I can run fast.') },
      { ...glance, name: 'Class 1 words: mom, dad…', cards: [W2('mom', '👩', 'Mom is here.', 'Dad and ___ are here.', 'big run'), W2('dad', '👨', 'Dad can help.', 'Mom and ___ are here.', 'red sit'), W2('boy', '👦', 'The boy runs fast.', 'He is a ___.', 'see put'), W2('see', '🐦', 'I see a bird.', 'I ___ a bird.', 'sad day'),
        { w: 'may', pic: '🙋', s: 'May I come in?', say: 'may. May I come in?', q: Q('🙋', '___ I come in?', 'May', 'Red Boy') }, { w: 'put', pic: '📚', s: 'Put your book here.', say: 'put. Put your book here.', q: Q('📚', '___ your book here.', 'Put', 'Day Sad') }, W2('sad', '😢', 'Do not be sad.', 'He is crying. He is ___.', 'put for'), W2('tea', '🍵', 'Dad has tea.', 'Dad drinks hot ___.', 'day sad')] },
      { ...glance, name: 'Class 1 words: big, new…', cards: [W2('big', '🐘', 'That is a big elephant.', 'The elephant is ___.', 'ask for'), W2('new', '🖊️', 'My pen is new.', 'My pen is not old. It is ___.', 'day get'), W2('for', '🎁', 'This is for you.', 'This gift is ___ you.', 'ask big'), W2('day', '☀️', 'School is good every day.', 'I go to school every ___.', 'let out'),
        { w: 'let', pic: '🚪', s: 'Let me go.', say: 'let. Let me go.', q: Q('🚪', '___ me go, please.', 'Let', 'Day Big') }, W2('ask', '🙋', 'Ask your mom.', 'If you do not know, ___ your mom.', 'big for'), W2('fun', '🎉', 'We have fun together.', 'We play and have ___!', 'ask let'), W2('out', '🏃', 'Go out to play.', 'Go ___ to play.', 'big all'), W2('all', '👨‍👩‍👧‍👦', 'We are all here.', 'One, two, three… we are ___ here!', 'let put')] } ] },

    { id: 'four-letters', e: '🐸', name: '4-Letter Words', about: 'frog, ship, moon, cake: two letters that work as a team', quick: COMMON4, goal: 'reads longer words with blends, sh, ch, ck, ee, oo and magic e', sets: [
      { name: 'frog, tent', tip: 'Two consonants together: say both, quickly. f-r-o-g!', ask: wordAsk, cards: words('frog~🐸~The frog can jump. | drum~🥁~I hit the drum. | flag~🚩~The flag is red. | crab~🦀~The crab is on the sand. | nest~🪺~The egg is in the nest. | tent~⛺~We sleep in a tent. | hand~✋~This is my hand. | milk~🥛~I drink milk.') },
      { name: 'ship, duck', tip: 'sh, ch, ck, ll: two letters, ONE sound.', ask: wordAsk, cards: words('ship~🚢~The ship is big. | fish~🐟~The fish can swim. | shop~🏪~We go to the shop. | duck~🦆~The duck is wet. | sock~🧦~I have one sock. | bell~🔔~The bell is loud. | doll~🪆~She has a doll. | dish~🍽️~The dish is hot.') },
      { name: 'tree, moon', tip: 'ee says "ee" and oo says "oo".', ask: wordAsk, cards: words('tree~🌳~The bird is in the tree. | feet~🦶~I have two feet. | moon~🌙~The moon is in the sky. | book~📖~I read a book. | boot~🥾~My boot is wet. | food~🍛~I like good food. | wood~🪵~The hut is made of wood. | seed~🌱~I put a seed in the mud.') },
      { name: 'cake, kite', tip: 'Magic e at the end is quiet. It makes the vowel say its own name!', ask: wordAsk, cards: words('cake~🎂~I like cake. | kite~🪁~My kite is up in the sky. | bike~🚲~I ride my bike. | nose~👃~This is my nose. | rose~🌹~The rose is red. | cube~🧊~The ice is a cube. | bone~🦴~The dog has a bone. | five~5️⃣~I have five pens.') },
      { name: 'rain, boat', tip: 'ai, oa, ar: more letter teams.', ask: wordAsk, cards: words('rain~🌧️~The rain is cold. | boat~⛵~The boat is on the sea. | goat~🐐~The goat eats grass. | road~🛣️~The bus is on the road. | star~⭐~I see a star. | farm~🚜~The cow is on the farm. | corn~🌽~I like corn. | bird~🐦~The bird can sing.') },
      { ...glance, name: 'Class 1 words: home, have…', cards: [W2('home', '🏠', 'I go home after school.', 'After school I go ___.', 'very have'), W2('have', '📕', 'I have a book.', 'I ___ a book.', 'home very'), W2('very', '🌟', 'This is very good.', 'You are ___ good!', 'have home'), W2('time', '⏰', 'It is time to go.', 'Look at the clock. It is ___ to go.', 'like good'),
        W2('like', '💖', 'I like to play.', 'I ___ to play.', 'very time'), W2('good', '👍', 'This food is good.', 'The food is yummy. It is ___.', 'have home'), W2('help', '🤝', 'Can you help me?', 'I cannot do it. Please ___ me.', 'very good'), W2('girl', '👧', 'The girl is happy.', 'She is a ___.', 'have like')] },
      { ...glance, name: 'Class 1 words: here, many…', cards: [W2('here', '📍', 'Come here, please.', 'Come ___, please.', 'many blue'), W2('many', '🐦🐦🐦', 'There are many birds.', 'There are ___ birds.', 'give look'), W2('blue', '🌊', 'The sea is blue.', 'The sea is ___.', 'give look'), W2('fast', '🏃', 'He runs fast.', 'He runs very ___.', 'many give'),
        W2('kind', '🤗', 'She is kind.', 'She helps me. She is ___.', 'give look'), W2('look', '👀', 'We look at the sky.', 'We ___ at the sky.', 'kind many'), W2('give', '🎁', 'I give you a gift.', 'I ___ you a gift.', 'blue many'), W2('long', '🐍', 'The snake is long.', 'The snake is not short. It is ___.', 'give look')] } ] },

    { id: 'one-and-many', e: '🐱🐱', name: 'One and Many', about: 'cat, cats · box, boxes · foot, feet · this, these', goal: 'uses singular and plural words, and this / these', sets: [
      { name: 'add s', tip: 'More than one? Add s. One cat, two cats!', ask: manyAsk, cards: [N('cat', 'cats', '🐱'), N('dog', 'dogs', '🐶'), N('car', 'cars', '🚗'), N('ball', 'balls', '⚽'), N('star', 'stars', '⭐'), N('egg', 'eggs', '🥚'), N('tree', 'trees', '🌳'), N('book', 'books', '📕')] },
      { name: 'add es', tip: 'After s, x, sh and ch we add es. One box, two boxes!', ask: manyAsk, cards: [N('box', 'boxes', '📦'), N('bus', 'buses', '🚌'), N('fox', 'foxes', '🦊'), N('dish', 'dishes', '🍽️'), N('glass', 'glasses', '🥛'), N('dress', 'dresses', '👗'), N('peach', 'peaches', '🍑'), N('watch', 'watches', '⌚')] },
      { name: 'special ones', tip: 'Some words change completely. One foot, two feet!', ask: manyAsk, cards: [N('foot', 'feet', '🦶'), N('tooth', 'teeth', '🦷'), N('man', 'men', '👨'), N('woman', 'women', '👩'), N('child', 'children', '🧒'), N('mouse', 'mice', '🐭'), N('baby', 'babies', '👶'), N('leaf', 'leaves', '🍃')] },
      { name: 'this, these', tip: 'One: this is. Many: these are.', ask: [given], cards: words('This is a cat.~🐱 | These are cats.~🐱 🐱 🐱 | This is a ball.~⚽ | These are balls.~⚽ ⚽ ⚽ | The dog is big.~🐶 | The dogs are big.~🐶 🐶'),
        items: [Q('🐱', '___ is a cat.', 'This', 'These'), Q('🐱 🐱 🐱', '___ are cats.', 'These', 'This'), Q('⚽ ⚽', '___ are balls.', 'These', 'This'), Q('🌳', '___ is a tree.', 'This', 'These'), Q('🐶', 'The dog ___ big.', 'is', 'are'), Q('🐶 🐶', 'The dogs ___ big.', 'are', 'is'), Q('⭐ ⭐ ⭐', 'I see three ___.', 'stars', 'star'), Q('🍌', 'I eat one ___.', 'banana', 'bananas'), Q('🚗 🚗', 'Two ___ are on the road.', 'cars', 'car')] } ] },

    { id: 'i-you-they', e: '🙋', name: 'I, You, He, She, They', about: 'First, second and third person words, and my, your, his, her', goal: 'uses I / we, you, and he / she / it / they, with am, is and are', sets: [
      { name: 'I, we', tip: 'FIRST person: the one who is talking. Point to yourself! 👈', ask: [given], autoSay: true, cards: [
          { w: 'I', pic: '🙋', s: 'I am happy.', note: 'Only me' }, { w: 'we', pic: '👧🙋👦', s: 'We are friends.', note: 'Me and others' }, { w: 'my', pic: '🎒', s: 'This is my bag.', note: 'It belongs to me' }, { w: 'our', pic: '🏠', s: 'This is our house.', note: 'It belongs to all of us' }],
        items: [Q('🙋', 'Talk about yourself: ___ am happy.', 'I', 'We You'), Q('👧🙋', 'You and your friend: ___ are friends.', 'We', 'I He'), Q('🎒', 'I have a bag. It is ___ bag.', 'my', 'I we'), Q('🏠', 'We live here. It is ___ house.', 'our', 'we I'), Q('🙋', '___ can jump. Look at me!', 'I', 'She They'), Q('👨‍👩‍👧', 'Mum, Dad and I eat. ___ eat.', 'We', 'I It'), Q('👃', 'I have a nose. This is ___ nose.', 'my', 'our we'), Q('🏫', 'We go to school. It is ___ school.', 'our', 'I we')] },
      { name: 'you', tip: 'SECOND person: the one you are talking to. Point to your friend! 👉', ask: [given], autoSay: true, cards: [
          { w: 'you', pic: '🫵', s: 'You are my friend.', note: 'The person I talk to' }, { w: 'your', pic: '🖍️', s: 'Is this your pen?', note: 'It belongs to you' }],
        items: [Q('🫵', 'Talk to a friend: ___ are nice!', 'You', 'I He'), Q('🖍️', 'Ask a friend: is this ___ pen?', 'your', 'you I'), Q('🙏', 'Thank ___, Mum!', 'you', 'your I'), Q('❓', 'What is ___ name?', 'your', 'you we'), Q('🤗', 'How are ___?', 'you', 'your he'), Q('🎒', 'You have a bag. It is ___ bag.', 'your', 'you we'), Q('💖', 'I love ___, Dad!', 'you', 'your I'), Q('👟', 'Put on ___ shoes, please.', 'your', 'you we')] },
      { name: 'he, she, it, they', tip: 'THIRD person: someone or something we talk ABOUT.', ask: [given], autoSay: true, cards: [
          { w: 'he', pic: '👦', s: 'He is a boy.', note: 'A boy or a man' }, { w: 'she', pic: '👧', s: 'She is a girl.', note: 'A girl or a woman' }, { w: 'it', pic: '⚽', s: 'It is a ball.', note: 'A thing or an animal' }, { w: 'they', pic: '👦👧👦', s: 'They are playing.', note: 'More than one' }, { w: 'his', pic: '👦🎒', s: 'It is his bag.', note: 'It belongs to him' }, { w: 'her', pic: '👧🎒', s: 'It is her bag.', note: 'It belongs to her' }, { w: 'their', pic: '👦👧🏠', s: 'It is their house.', note: 'It belongs to them' }],
        items: [Q('👦', 'The boy is happy. ___ is happy.', 'He', 'She They'), Q('👧', 'The girl is singing. ___ is singing.', 'She', 'He They'), Q('⚽', 'The ball is round. ___ is round.', 'It', 'He They'), Q('👦👧', 'The boy and the girl play. ___ play.', 'They', 'He It'), Q('👦🎒', 'The boy has a bag. It is ___ bag.', 'his', 'he her'), Q('👧🎒', 'The girl has a bag. It is ___ bag.', 'her', 'she his'), Q('👨', 'Dad is tall. ___ is tall.', 'He', 'She It'), Q('👩', 'Mum is cooking. ___ is cooking.', 'She', 'He It'), Q('🐶🐶', 'The dogs run. ___ run.', 'They', 'It She')] },
      { name: 'am, is, are', tip: 'I am. You are. He is, she is, it is. We are, they are.', ask: [given], autoSay: true, cards: [
          { w: 'I am', pic: '🙋', s: 'I am six.' }, { w: 'you are', pic: '🫵', s: 'You are kind.' }, { w: 'he is', pic: '👦', s: 'He is tall.' }, { w: 'she is', pic: '👧', s: 'She is happy.' }, { w: 'it is', pic: '🐶', s: 'It is a dog.' }, { w: 'we are', pic: '👧🙋👦', s: 'We are friends.' }, { w: 'they are', pic: '👦👧👦', s: 'They are playing.' }],
        items: [Q('🙋', 'I ___ a child.', 'am', 'is are'), Q('🫵', 'You ___ my friend.', 'are', 'am is'), Q('👦', 'He ___ tall.', 'is', 'am are'), Q('👧', 'She ___ happy.', 'is', 'am are'), Q('🐶', 'It ___ a dog.', 'is', 'are am'), Q('👧🙋👦', 'We ___ in the park.', 'are', 'is am'), Q('👦👧👦', 'They ___ playing.', 'are', 'am is'), Q('🙋', 'I ___ ready for school!', 'am', 'is are')] } ] },

    { id: 'action-words', e: '🏃', name: 'Action Words', about: 'run, jump, eat, read: words for things we DO', quick: 'run jump walk skip hop sit stand climb write draw hold throw push pull open cut sing talk laugh cry eat drink sleep read play wash cook ride swim clap', goal: 'reads common action words and says what someone is doing', sets: [
      { name: 'move!', tip: 'Read the word, then DO it!', act: true, ask: actAsk, cards: words('run~🏃~I run fast. | walk~🚶~I walk to school. | jump~🦘~I can jump high. | sit~🪑~I sit on the chair. | swim~🏊~The fish can swim. | climb~🧗~I climb up. | ride~🚴~I ride a bike. | throw~🤾~I throw the ball.') },
      { name: 'every day', tip: 'Things we do every day.', act: true, ask: actAsk, cards: words('eat~🍽️~I eat my food. | drink~🥤~I drink water. | sleep~😴~I sleep at night. | wash~🧼~I wash my hands. | read~📖~I read a book. | write~✍️~I write my name. | cook~🍳~Mum can cook. | brush~🪥~I brush my teeth.') },
      { name: 'fun', tip: 'Happy things to do!', act: true, ask: actAsk, cards: words('sing~🎤~I sing a song. | dance~💃~I like to dance. | clap~👏~Clap your hands. | play~⚽~We play in the park. | laugh~😂~I laugh a lot. | cry~😭~Do not cry. | hug~🤗~I hug my mum. | wave~👋~Wave to your friend.') },
      { name: 'doing it now: -ing', tip: 'Happening right now? Add ing. He is running!', ask: [picToWord, wordToPic, gap, orderWords], cards: words('He is running.~🏃~running | She is dancing.~💃~dancing | He is sleeping.~😴~sleeping | She is reading.~📖~reading | He is eating.~🍽️~eating | She is singing.~🎤~singing | He is swimming.~🏊~swimming | She is writing.~✍️~writing', (w, pic, k) => ({ w, pic, k })) },
      { name: 'I run, he runs', tip: 'With he, she or it, the action word gets an s.', ask: [given], cards: words('I run. He runs.~🏃 | I eat. She eats.~🍽️ | I play. He plays.~⚽ | I sing. She sings.~🎤'),
        items: [Q('🏃', 'He ___ fast.', 'runs', 'run'), Q('🏃', 'I ___ fast.', 'run', 'runs'), Q('🍽️', 'She ___ rice.', 'eats', 'eat'), Q('⚽', 'We ___ in the park.', 'play', 'plays'), Q('🐱', 'The cat ___ on the bed.', 'sits', 'sit'), Q('🎤', 'They ___ a song.', 'sing', 'sings'), Q('📖', 'Dad ___ a book.', 'reads', 'read'), Q('😴', 'I ___ in my bed.', 'sleep', 'sleeps')] } ] },

    { id: 'sentences', e: '📖', name: 'Read Sentences', about: 'Read by yourself: tiny sentences, longer ones, then little stories', goal: 'reads a short sentence alone and understands it', sets: [
      { name: 'I am, It is, I can', tip: 'The same start, a new ending. Read it in one go!', ask: [readPic, gap, orderWords], cards: words('I am happy.~😊~happy | I am sad.~😢~sad | It is hot.~🔥~hot | It is cold.~🧊~cold | I can run.~🏃~run | I can read.~📖~read | The dog is big.~🐶~dog | I like milk.~🥛~milk', (w, pic, k) => ({ w, pic, k })) },
      { name: 'tiny', tip: 'Put your finger under each word as you read.', ask: [readPic, gap, orderWords], cards: words('I see a cat.~🐱~cat | It is a bus.~🚌~bus | The sun is hot.~☀️~sun | The pig is fat.~🐷~pig | It is my hat.~🎩~hat | I have a cup.~☕~cup | The hen is red.~🐔~hen | I can run.~🏃~run', (w, pic, k) => ({ w, pic, k })) },
      { name: 'longer', tip: 'Read the whole sentence, then think: what does it say?', ask: [readPic, orderWords, gap], cards: words('The cat is on the bed.~🐱🛏️~bed | The dog is in the van.~🐶🚐~van | The fox is in a box.~🦊📦~box | He can ride a bike.~👦🚲~bike | She has a big doll.~👧🪆~doll | The frog is on a log.~🐸🪵~log | The duck is in the rain.~🦆🌧️~rain | The goat is on the farm.~🐐🚜~farm', (w, pic, k) => ({ w, pic, k })) },
      { name: 'who is doing what?', tip: 'Look for WHO, and what they are DOING.', ask: [readPic, orderWords, gap], cards: words('The boy is eating a mango.~👦🥭~mango | The girl is reading a book.~👧📖~book | The birds are in the tree.~🐦🐦🌳~tree | The baby is sleeping now.~👶😴~sleeping | They are playing with a ball.~👦👧⚽~ball | Dad is washing the car.~👨🚗~car | We are going to school.~👧👦🏫~school | Mum is making a cake.~👩🎂~cake', (w, pic, k) => ({ w, pic, k })) },
      { name: 'little stories', tip: 'Read the story yourself. Then answer.', cards: STORIES, items: STORIES.flatMap(st => st.qs.map(([q, a, x]) => ({ st, q, a, x: x.split('|') }))),
        ask: [c => ({ tell: 'Read the story. Then answer the question.', show: `<div class="q-story"><b>${c.st.pic} ${c.st.title}</b><br>${c.st.w}</div>${big(c.q)}`, choices: opt(c.a, c.x, T), yay: `Yes: ${c.a}!`, read: `${c.st.say} ${c.q}` })] } ] },
  ];

  window.StepData = { STEPS, byId: id => STEPS.find(s => s.id === id),
    // question n of a round: a different card each time, taking the makers in turn
    round(set, n) {
      const pool = mix(set.items || set.cards), out = [];
      for (let i = 0; out.length < n && i < n * 6; i++) {
        const c = pool[i % pool.length];
        for (let k = 0; k < set.ask.length; k++) { const q = set.ask[(out.length + k) % set.ask.length](c, set); if (q) { out.push(q); break; } }
      }
      return out;
    } };
})();
