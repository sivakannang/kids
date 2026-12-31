/* =========================================================
   Every game on the home page: 9 subjects → sections → games.
   A game:   [emoji, name, about, folder, levels, skills]      e.g. levels '2-4', skills 'lr'
   An idea:  [emoji, name, about]                               shown as "Coming soon"
   Skills:   l = listen, s = speak, r = read, w = write, t = think, d = do
   A section's `track` has its own level for each child (English can be 5 while Kannada is 1). No track = the subject's level.
   ========================================================= */
window.CATALOG = (function () {
  const LEVELS = [
    { n: 1, e: '🌰', name: 'Seed', age: 'about 2½ to 3½', can: 'listens, points and names things' },
    { n: 2, e: '🌱', name: 'Sprout', age: 'about 3½ to 4½', can: 'knows some letter sounds, counts to 10, knows shapes' },
    { n: 3, e: '🌿', name: 'Plant', age: 'about 4½ to 5½', can: 'reads short words, counts to 20' },
    { n: 4, e: '🌸', name: 'Flower', age: 'about 5½ to 6½', can: 'reads sentences, counts to 100, adds' },
    { n: 5, e: '🌳', name: 'Tree', age: 'about 6½ to 7½', can: 'reads stories, adds and takes away, tells the time' },
  ];
  const SKILLS = { l: ['👂', 'Listen'], s: ['🗣️', 'Speak'], r: ['📖', 'Read'], w: ['✍️', 'Write'], t: ['🧠', 'Think'], d: ['🤸', 'Do'] };
  const LANGS = { english: ['🔤', 'English'], tamil: ['🌺', 'Tamil · தமிழ்'], hindi: ['🪷', 'Hindi · हिंदी'], kannada: ['🌼', 'Kannada · ಕನ್ನಡ'] };
  const R = 'ready/';
  const SUBJECTS = [
    { id: 'lang', e: '🗣️', name: 'Languages', about: 'Listen, speak, read and write', color: 'c-purple', sections: [
      { track: 'english', name: '🎒 English step by step', items: [
        ['🎒', 'Ready for Class 1: Start Here!', 'See all 8 steps and your stars', 'ready', '2-5', 'r'],
        ['🔤', '1. Know My Letters', 'Big and small letters, sounds, and look-alikes like b and d', R + 'letters', '2-3', 'lr'],
        ['✌️', '2. 2-Letter Words', 'at, in, on, he, we… read them at a glance', R + 'two-letters', '3-3', 'r'],
        ['🐱', '3. 3-Letter Words', 'cat, bed, pig, dog, sun: read and spell', R + 'three-letters', '3-4', 'r'],
        ['🐸', '4. 4-Letter Words', 'frog, ship, moon, cake: letters that work as a team', R + 'four-letters', '4-4', 'r'],
        ['🐱', '5. One and Many', 'cat, cats · box, boxes · foot, feet', R + 'one-and-many', '4-5', 'rt'],
        ['🙋', '6. I, You, He, She, They', 'First, second and third person words', R + 'i-you-they', '4-5', 'rt'],
        ['🏃', '7. Action Words', 'Read run, jump, eat… then do it!', R + 'action-words', '3-5', 'rd'],
        ['📖', '8. Read Sentences', 'From "I see a cat." to little stories', R + 'sentences', '4-5', 'r'],
        ['✅', 'Am I Ready?', 'A 5-minute check, with a report for grown-ups', R + 'check', '3-5', 't'] ] },
      { track: 'english', name: '🔤 English: listen and speak', items: [
        ['🖼️', 'Picture Talk', 'Animals, birds, fruits, vehicles, and tell a story', 'little/picture-talk', '1-3', 'ls'],
        ['🎵', 'Rhyme & Sing', 'Action songs to sing and clap, and rhyming pictures', 'little/rhyme-and-sing', '1-3', 'lsd'],
        ['📚', 'Story Time: Listen', 'Listen to stories and answer questions', 'little/story-time', '1-4', 'lt'],
        ['🐣', 'Who Am I?', 'Listen to the clues and guess!', 'little/who-am-i', '2-4', 'lt'],
        ['↔️', 'Opposites', 'Big and small, hot and cold: learn, find and act them out', 'little/opposites', '1-3', 'ld'],
        ['👂', 'Listen and Do', 'Touch your nose, jump twice, clap three times'] ] },
      { track: 'english', name: '📖 English: read and write', items: [
        ['🔤', 'Letter Sounds', 'Phonics: s a t p i n… and the vowel friends', 'little/letter-sounds', '2-3', 'lr'],
        ['🔊', 'Phonics Fun', 'A says a, as in apple! Letters and their sounds', 'english/phonics-fun', '2-4', 'lr'],
        ['✍️', 'Trace It', 'Write letters and numbers with your finger', 'little/trace-it', '2-4', 'w'],
        ['🚂', 'Blend It', 'Push sounds together: a-t at, c-a-t cat!', 'little/blend-it', '3-3', 'r'],
        ['👀', 'Sight Words', 'the, and, is, I… flash cards, find it, balloon pop', 'little/sight-words', '3-4', 'r'],
        ['🧱', 'Sentence Builder', 'Put words together: I see two big red balls!', 'little/sentence-builder', '3-4', 'r'],
        ['🧩', 'Word Match', 'Match pictures and words, and spell them', 'english/word-match', '4-5', 'r'],
        ['🔁', 'Rhyme Time', 'Word families and rhymes: cat, hat, bat!', 'english/rhyme-time', '4-5', 'lr'],
        ['📚', 'Story Time: Read', 'Read-along stories: tap any word to hear it', 'english/story-time', '4-5', 'r'],
        ['📄', 'Common Words', 'A word list to print and read together', 'english/class-1-basics/common-words.pdf', '3-5', 'r'] ] },
      { track: 'tamil', name: '🌺 Tamil · தமிழ்', items: [
        ['🐘', 'Tamil Animal Words', '33 animals and birds in Tamil', 'tamil/animal-words', '1-4', 'ls'],
        ['🔢', 'Tamil Numbers & Colours', 'ஒன்று to பத்து, and colours in Tamil', 'tamil/numbers-colours', '1-4', 'ls'],
        ['அ', 'Uyir Ezhuthukkal', 'The 12 Tamil vowels with words and pictures', 'tamil/uyir-ezhuthukkal', '2-5', 'lr'],
        ['க்', 'Mei Ezhuthukkal', 'The 18 Tamil consonants, hard, soft and in-between', 'tamil/mei-ezhuthukkal', '3-5', 'lr'],
        ['கா', 'Uyirmei Letters', 'க் + ஆ = கா: how Tamil letters join, and first words', 'tamil/uyirmei', '4-5', 'r'],
        ['📜', 'Aathichoodi', 'Avvaiyar\'s little lines of wisdom, அ to ஃ', 'tamil/aathichoodi', '3-5', 'lt'],
        ['✍️', 'Trace Tamil Letters', 'Write அ, ஆ, இ with your finger'], ['📖', 'Tamil Stories', 'Short stories to read in Tamil'] ] },
      { track: 'hindi', name: '🪷 Hindi · हिंदी', items: [
        ['अ', 'Hindi Swar', 'The Hindi vowels: अ आ इ ई…', 'hindi/swar', '2-5', 'lr'],
        ['क', 'Hindi Vyanjan', 'Hindi consonants: क ख ग… in 5 mouth families', 'hindi/vyanjan', '3-5', 'lr'],
        ['का', 'Hindi Matras', 'Vowel signs: क का कि की…, and first words', 'hindi/matras', '4-5', 'r'],
        ['✍️', 'Trace Hindi Letters', 'Write अ, आ, इ with your finger'], ['📖', 'Hindi Sentences', 'Read little Hindi sentences'] ] },
      { track: 'kannada', name: '🌼 Kannada · ಕನ್ನಡ', items: [
        ['ಅ', 'Kannada Swaragalu', 'The Kannada vowels: ಅ ಆ ಇ ಈ…', 'kannada/swaragalu', '2-5', 'lr'],
        ['ಕ', 'Kannada Vyanjanagalu', 'Kannada consonants: ಕ ಖ ಗ… with picture words', 'kannada/vyanjanagalu', '3-5', 'lr'],
        ['ಕಾ', 'Kannada Kagunita', 'Vowel signs: ಕ ಕಾ ಕಿ ಕೀ…, and first words', 'kannada/kagunita', '4-5', 'r'],
        ['✍️', 'Trace Kannada Letters', 'Write ಅ, ಆ, ಇ with your finger'], ['📖', 'Kannada Sentences', 'Read little Kannada sentences'] ] },
      { name: '🌐 Many languages together', items: [
        ['🗣️', 'Word Explorer', 'One picture, four languages: English, தமிழ், हिंदी, ಕನ್ನಡ', 'languages/word-explorer', '2-5', 'ls'],
        ['🗨️', 'Everyday Phrases', 'Hello, thank you, how are you? in 4 languages', 'languages/everyday-phrases', '2-5', 'ls'] ] } ] },

    { id: 'maths', e: '🔢', name: 'Maths', about: 'Numbers, shapes, time and measuring', color: 'c-orange', sections: [
      { name: '🔢 Numbers', items: [
        ['🔢', 'Number Friends', 'Learn, find and count 1 to 10 (and 20)', 'little/number-friends', '1-3', 'l'],
        ['🍎', 'Counting Fun', 'Tap and count, how many?, and adding', 'maths/counting-fun', '2-4', 't'],
        ['🔟', 'Number Bonds', 'Pairs that make 10: ten frames and bubble pop', 'maths/number-bonds', '4-5', 't'],
        ['✖️', 'Times Tables', 'Jump along the number line with the frog', 'maths/times-tables', '5-5', 't'],
        ['🍕', 'Fraction Pizza', 'Halves, thirds and quarters: cut, eat and share', 'maths/fraction-pizza', '5-5', 't'],
        ['➖', 'Taking Away', 'Five birds, two fly off. How many are left?'], ['⚖️', 'More or Less', 'Compare numbers: bigger, smaller, equal'], ['💯', 'Tens and Ones', 'Numbers up to 100, in bundles of ten'], ['⚡', 'Mental Maths Sprint', 'Quick sums against the clock'] ] },
      { name: '🔷 Shapes', items: [
        ['🎨', 'Colours & Shapes', 'Learn colours and shapes, then find the red circle!', 'little/colours-shapes', '1-3', 'l'],
        ['🔷', 'Shapes Hunt', 'Find circles, squares and triangles all around you', 'maths/shapes-hunt', '3-5', 't'] ] },
      { name: '⏰ Time and calendar', items: [
        ['⏰', 'Tick-Tock World Explorer', 'Read the clock and travel the world’s time zones', 'maths/world-clock', '4-5', 'rt'],
        ['🗓️', 'Time Words', 'Yesterday, day after tomorrow, next week… on a real calendar', 'maths/time-words', '4-5', 'rt'],
        ['📅', 'Birthday & Calendar', 'Days, weeks, months and a birthday countdown', 'maths/birthday-calendar', '4-5', 'rt'],
        ['⏱️', 'How Long Is a Second?', 'Feel seconds, guess 10 seconds, tap race, fill the time jars', 'maths/how-long-is-a-second', '3-5', 'd'],
        ['🪜', 'Time Ladder', 'Climb from a second up to a thousand years', 'maths/time-ladder', '5-5', 't'],
        ['🎂', 'My Life in Numbers', 'How many days, hours and heartbeats old are you?', 'maths/my-life-in-numbers', '4-5', 't'] ] },
      { name: '📏 Measuring', items: [
        ['✋', 'Hands & Feet', 'Measure with hands, feet and paper clips. Why do we need rulers?', 'maths/hands-and-feet', '3-5', 'd'],
        ['📏', 'Ruler Race', 'Centimetres, metres and kilometres', 'maths/ruler-race', '5-5', 't'],
        ['⚖️', 'Balance Scale', 'Heavy or light? Grams and kilograms', 'maths/balance-scale', '3-5', 't'],
        ['🏁', 'Speed Race', 'From a snail to the speed of light', 'maths/speed-race', '4-5', 't'],
        ['🌡️', 'Hot & Cold', 'Thermometers and temperature', 'maths/hot-and-cold', '4-5', 't'] ] } ] },

    { id: 'think', e: '🏆', name: 'Think & Challenge', about: 'Puzzles, reasoning and olympiad practice', color: 'c-sun', sections: [
      { name: '🧩 Reasoning', items: [
        ['🔁', 'Patterns', 'What comes next? 🔴🔵🔴🔵… and number patterns', 'maths/patterns', '3-5', 't'],
        ['🔍', 'Odd One Out', 'Which one does not belong, and why?'], ['🌓', 'Match the Shadow', 'Whose shadow is it?'], ['🪞', 'Mirror Images', 'What does it look like in the mirror?'], ['🧺', 'Sort It', 'Group things by colour, size or kind'], ['🧭', 'Left, Right, Between', 'Follow the clues to find the place'], ['🔐', 'Secret Codes', 'Crack the letter and number codes'] ] },
      { name: '🏅 Olympiad practice', items: [
        ['➕', 'Maths Challenge', 'Tricky number puzzles and word problems'], ['🔬', 'Science Challenge', 'Think like a scientist'], ['📝', 'English Challenge', 'Words, spelling and sentences'], ['🌐', 'General Knowledge Challenge', 'People, places, animals and inventions'], ['⏳', 'Practice Test', 'A timed test, with a report by topic'] ] },
      { name: '❓ Curiosity', items: [
        ['❓', 'Why Jar', 'Collect your questions and find answers together', 'mind/why-jar', '3-5', 'ts'] ] } ] },

    { id: 'science', e: '🔬', name: 'Science', about: 'My body, how things work, space and the universe', color: 'c-blue', sections: [
      { name: '🫀 My body and health', items: [
        ['🫀', 'My Body', 'Heart, lungs, bones and brain, and count your heartbeat', 'science/my-body', '3-5', 't'],
        ['🚤', 'Journey Inside the Body', 'Ride a tiny submarine from the mouth to the brain', 'science/body-journey', '4-5', 'l'],
        ['👶', 'How a Baby Grows', 'Nine months, from a tiny dot to a baby', 'science/baby-grows', '4-5', 'l'],
        ['🦠', 'Germ Defenders', 'How germs spread, how your body fights them, and why we wash our hands', 'science/germ-defenders', '2-5', 'ld'],
        ['✋', 'My Five Senses', 'See, hear, smell, taste and touch'] ] },
      { name: '🧪 How things work', items: [
        ['🧲', 'Magnets', 'Guess and test what sticks, and push and pull', 'science/magnets', '3-5', 't'],
        ['🔬', 'Zoom In!', 'Down to cells, bacteria, viruses, DNA and atoms, plus a microscope lab', 'science/zoom-in', '4-5', 't'],
        ['🌋', 'Volcanoes', 'Make one erupt, see inside, and find India\'s only active volcano', 'science/volcanoes', '4-5', 't'],
        ['🛶', 'Float or Sink?', 'Guess first, then drop it in the water'] ] },
      { name: '🌍 Earth, Sun and Moon', items: [
        ['🌍', 'Spin the Earth', 'Why do we have day and night? Why 24 hours?', 'science/spin-the-earth', '4-5', 't'],
        ['☀️', 'Around the Sun', 'Why is a year 365 days? Why do we have seasons?', 'science/around-the-sun', '4-5', 't'],
        ['🌙', 'Moon Phases', 'Why the Moon grows for 15 days and shrinks for 15 days: Amavasai to Pournami', 'science/moon-phases', '4-5', 't'],
        ['🌑', 'Eclipse!', 'Move the Moon to make solar and lunar eclipses', 'science/eclipse', '5-5', 't'] ] },
      { name: '🚀 Space', items: [
        ['🪐', 'Planet Jump', 'Jump on the Moon, Mars and Jupiter: gravity is different everywhere!', 'science/planet-jump', '3-5', 'd'],
        ['🔭', 'Planet Trip', 'How big are the planets, and how far away?', 'science/planet-trip', '4-5', 't'],
        ['🚀', 'Rocket Launch', 'Orbit and escape velocity: how fast to leave a planet?', 'science/rocket-launch', '5-5', 't'],
        ['💡', 'Light Travel', 'How fast is light? What is a light year?', 'science/light-travel', '5-5', 't'],
        ['✨', 'Star Patterns', 'Join the stars: Saptarishi, Orion and more', 'science/star-patterns', '4-5', 't'],
        ['☀️', 'The Sun\'s Journey', 'The Sun spins, and the planets spiral after it through space', 'science/sun-journey', '5-5', 't'],
        ['🪐', 'Build a Solar System', 'Put the planets in order around the Sun'] ] },
      { name: '🌌 Universe', items: [
        ['🔭', 'Zoom Out!', 'From you all the way out to the whole universe', 'science/zoom-out', '4-5', 't'],
        ['⭐', 'Life of a Star', 'Stars are born, shine, and change: supernovas and more', 'science/life-of-a-star', '5-5', 't'],
        ['⚫', 'Black Hole', 'Squeeze the Earth until even light can’t escape!', 'science/black-hole', '5-5', 't'],
        ['🫧', 'Many Universes?', 'A big “what if…?” story, and make your own universe', 'science/many-universes', '5-5', 't'] ] } ] },

    { id: 'evs', e: '🌱', name: 'EVS: Around Me', about: 'Plants, animals, weather, home and helpers', color: 'c-green', sections: [
      { name: '🐾 Plants and animals', items: [
        ['🐾', 'Animal Homes', 'Who lives where? Match animals to their homes', 'science/animal-homes', '1-4', 'lt'],
        ['🌱', 'How Plants Grow', 'Grow a seed into a plant, and learn its parts', 'science/how-plants-grow', '3-5', 't'],
        ['🐣', 'Animals and Their Babies', 'Cow and calf, hen and chick'] ] },
      { name: '🌦️ Weather and seasons', items: [
        ['🌦️', 'Weather Watch', 'Rain, clouds, wind, rainbows and a weather diary', 'science/weather-watch', '2-5', 't'],
        ['🌾', 'Seasons of India', 'Summer, monsoon, winter and harvest festivals'] ] },
      { name: '♻️ Clean and green', items: [
        ['♻️', 'Recycling Sorter', 'Wet, dry or reject? Sort the rubbish!', 'science/recycling-sorter', '3-5', 't'],
        ['💧', 'Save Water', 'Find and fix every leak'] ] },
      { name: '🏘️ Home and neighbourhood', items: [
        ['👨‍👩‍👧', 'My Family and Home', 'Who is who, and what is in each room?'], ['👩‍🚒', 'Our Helpers', 'Doctor, farmer, driver, teacher: who helps us, and how?'], ['🚌', 'Things That Go', 'On land, on water, in the air'], ['🥗', 'Healthy Food', 'Build a colourful plate'] ] } ] },

    { id: 'world', e: '🌍', name: 'My World', about: 'India, countries, maps and famous places', color: 'c-red', sections: [
      { name: '🗺️ India and the world', items: [
        ['🗺️', 'States & Countries', 'Indian states and countries: capitals, languages and hello!', 'world/states-and-countries', '4-5', 'rt'],
        ['🚩', 'Flag Quiz', 'Flags, countries, capitals and continents', 'world/flag-quiz', '4-5', 't'],
        ['🌏', 'Continents Puzzle', 'Put the 7 continents in their places', 'world/continents-puzzle', '4-5', 't'],
        ['🏛️', 'Famous Landmarks', 'Taj Mahal, Eiffel Tower, pyramids and more', 'world/famous-landmarks', '3-5', 't'],
        ['🇮🇳', 'Symbols of India', 'National animal, bird, flower, flag and more'], ['🪔', 'Festivals of India', 'Pongal, Diwali, Eid, Christmas and more'], ['🦸', 'Great People', 'Scientists, leaders, sportspeople and artists'] ] } ] },

    { id: 'life', e: '💛', name: 'Me & Others', about: 'Feelings, kindness, teamwork, leadership and money', color: 'c-pink', sections: [
      { name: '😊 My feelings and mind', items: [
        ['😊', 'Feelings Check-in', 'How do I feel today? Name it and share it', 'mind/feelings-check-in', '1-5', 'st'],
        ['🌱', 'Focus Garden', 'Grow a flower while you focus, plus calm breathing', 'mind/focus-garden', '2-5', 'd'],
        ['🌠', 'Imagine Time', 'Close your eyes for a calm imagination journey', 'mind/imagine-time', '2-5', 'l'],
        ['🙏', 'Gratitude Jar', 'Three good things about today', 'mind/gratitude-jar', '3-5', 'sw'],
        ['🌊', 'Big Feelings', 'What can I do when I am angry, scared or jealous?'], ['🩹', 'Oops, a Mistake!', 'Losing, failing and trying again'] ] },
      { name: '🌟 Good behaviour', items: [ ['🙏', 'Magic Words', 'Please, thank you, sorry, excuse me'], ['⏳', 'Waiting My Turn', 'Why is waiting hard, and how can I do it?'], ['🤥', 'Telling the Truth', 'What would you do?'], ['🪥', 'My Good Habits', 'Brush, tidy, sleep on time: a daily chart'] ] },
      { name: '💝 Kindness', items: [
        ['💝', 'Kindness Diary', 'Kind things I did, and kind things done for me', 'mind/kindness-diary', '2-5', 'sw'],
        ['🫂', 'How Would They Feel?', 'Step into someone else\'s shoes'], ['🐕', 'Kind to Animals and Nature', 'Little ways to care'] ] },
      { name: '🤝 Teamwork and community', items: [ ['🤝', 'Better Together', 'Puzzles two players solve as a team'], ['🎲', 'Share It Fairly', 'Toys, turns and snacks'], ['🏘️', 'Help My Community', 'Small jobs that make a big difference'] ] },
      { name: '🦁 Leadership', items: [
        ['🪜', 'Goal Ladder', 'Climb one small step towards a goal every day', 'mind/goal-ladder', '3-5', 'dt'],
        ['🫙', 'Dream Jar', 'Draw your dreams and keep them safe', 'mind/dream-jar', '2-5', 'w'],
        ['🙌', 'Everyone Joins In', 'How a good leader includes others'], ['🧭', 'You Decide', 'Choose, and see what happens next'], ['🎤', 'Speak Up', 'Say your idea in front of others'] ] },
      { name: '💰 Money sense', items: [
        ['🛒', 'Money Shop', 'Buy toys with ₹ coins and notes, and work out the change', 'maths/money-shop', '4-5', 't'],
        ['🤔', 'Need or Want?', 'Do I need it, or do I just want it?'], ['🐷', 'My Piggy Bank', 'Save a little for something special'], ['💼', 'Where Does Money Come From?', 'Work, earning, saving and giving'] ] },
      { name: '🛡️ Staying safe', items: [ ['🚦', 'Road Safety', 'Stop, look and cross'], ['🛑', 'Safe and Unsafe', 'Fire, sharp things, water and medicine'], ['🙅', 'My Body Is Mine', 'To play with a parent: safe touch, and who to tell'] ] } ] },

    { id: 'sports', e: '🏅', name: 'Sports & Games', about: 'Chess, sports, moving and playing fair', color: 'c-brown', sections: [
      { name: '♟️ Board games', items: [
        ['♟️', 'Chess', 'Meet the pieces, solve puzzles, and play the computer or a friend', 'sports/chess', '3-5', 'td'],
        ['⭕', 'Noughts and Crosses', 'Three in a row wins'], ['🐍', 'Snakes and Ladders', 'A game that began in India'], ['🟢', 'Ludo', 'Race all four home'] ] },
      { name: '🏏 Know the sport', items: [ ['🏏', 'Cricket', 'Bat, bowl and field: how it works'], ['⚽', 'Football', 'Teams, goals and rules'], ['🤼', 'Kabaddi and Kho-Kho', 'Fast Indian games'], ['🏸', 'Badminton, Hockey and More', 'What do you need, and how do you win?'], ['🏆', 'Sports Stars', 'Indian champions, and how they practised'] ] },
      { name: '🤸 Move your body', items: [ ['🧘', 'Yoga for Kids', 'Tree, cat, cobra and more'], ['🤸', 'Daily Exercise', 'Stretch, jump and balance'] ] },
      { name: '🤝 Good sport', items: [ ['🤝', 'Winning and Losing', 'How to win kindly and lose bravely'], ['⚖️', 'Playing Fair', 'What would you do?'] ] } ] },

    { id: 'art', e: '🎨', name: 'Art & Music', about: 'Draw, mix colours, play and drum', color: 'c-teal', sections: [
      { name: '🎨 Art', items: [
        ['🖍️', 'Drawing Pad', 'Draw, stamp, mirror-paint and colour in pictures', 'art-and-music/drawing-pad', '1-5', 'w'],
        ['🎨', 'Colour Mixing', 'Red + yellow = ? Mix paints and lights', 'art-and-music/colour-mixing', '2-5', 't'],
        ['〰️', 'First Lines', 'Lines, curves and zigzags, ready for writing'] ] },
      { name: '🎵 Music', items: [
        ['🎹', 'Little Piano', 'Play Sa Re Ga Ma, Twinkle Twinkle, and record your own tune', 'art-and-music/little-piano', '1-5', 'ld'],
        ['🥁', 'Rhythm Game', 'Copy the beat, play drums, make your own beat', 'art-and-music/rhythm-game', '2-5', 'ld'] ] } ] },
  ];
  // one "Why?" a day: [question, answer, folder of a game to play next]
  const WHYS = [
    ['Why is the sky blue?', 'Sunlight is made of many colours. The air scatters blue light all over the sky more than red light, so we see blue everywhere!', 'art-and-music/colour-mixing'],
    ['Why do we have day and night?', 'The Earth spins like a top. When our side faces the Sun it is day, and when it turns away it is night.', 'science/spin-the-earth'],
    ['Why do we wash our hands?', 'Tiny germs that we cannot see ride on our hands. Soap and water wash them away before they get inside us.', 'science/germ-defenders'],
    ['Why does the Moon change shape?', 'The Moon is always a round ball. We see only the part lit by the Sun, and that changes as it goes around the Earth.', 'science/moon-phases'],
    ['Why do leaves look green?', 'Leaves have a green helper called chlorophyll. It catches sunlight to make food for the plant.', 'science/how-plants-grow'],
    ['Why does it rain?', 'The Sun warms water and it floats up as vapour. High up it cools into drops and makes clouds. When the drops get heavy, they fall!', 'science/weather-watch'],
    ['Why do we need sleep?', 'While you sleep, your body grows and mends itself, and your brain sorts out what you learned today.', 'science/my-body'],
    ['Why does a magnet stick to some things?', 'A magnet pulls things made of iron, like most steel. It does not pull wood, plastic or paper.', 'science/magnets'],
    ['Why do birds have hollow bones?', 'Many birds have light, hollow bones. Being light helps them fly.', 'science/animal-homes'],
    ['Why is a wheel round?', 'A circle has no corners, so it rolls smoothly. A square wheel would go bump, bump, bump!', 'maths/shapes-hunt'],
    ['Why do we say "thank you"?', 'It tells people that we noticed their kindness. It makes them feel good, and us too!', 'mind/gratitude-jar'],
    ['Why do things fall down?', 'The Earth pulls everything towards it. This pull is called gravity.', 'science/planet-jump'],
    ['Why do we feel angry sometimes?', 'Anger is a message that something feels wrong or unfair. Slow breaths help us calm down and then talk about it.', 'mind/feelings-check-in'],
    ['Why do we use rulers?', 'Everyone\'s hands and feet are different sizes. A centimetre is the same for everybody!', 'maths/hands-and-feet'],
    ['Why do stars twinkle?', 'Starlight wobbles as it comes through our moving air, so the star seems to twinkle.', 'science/star-patterns'],
    ['Why do we have money?', 'Long ago people swapped things. Money makes it easier: you can sell one thing and buy something else later.', 'maths/money-shop'],
    ['Why does ice melt?', 'Warm air gives heat to the ice. When it gets warm enough, the solid ice turns into water.', 'maths/hot-and-cold'],
    ['Why does my heart beat?', 'Your heart is a pump. Each beat pushes blood around your body, carrying food and oxygen.', 'science/body-journey'],
    ['Why do volcanoes erupt?', 'Deep down, some rock is so hot that it melts. Gas pushes it up until it bursts out!', 'science/volcanoes'],
    ['Why do people speak different languages?', 'Groups of people lived far apart for a long time, and each group slowly made its own words.', 'languages/word-explorer'],
    ['Why do we sort our rubbish?', 'Peels can become food for plants, and paper and bottles can be made into new things. Mixed up, they are hard to use again.', 'science/recycling-sorter'],
  ];
  // turn the short lists into objects
  SUBJECTS.forEach(s => s.sections.forEach(sec => { sec.subject = s; sec.trackId = sec.track || s.id; sec.items = sec.items.map(([e, name, about, dir, lv, sk]) => {
    if (!dir) return { e, name, about, sec }; const [a, b] = lv.split('-').map(Number);
    return { e, name, about, sec, key: dir, path: /\.pdf$/.test(dir) ? dir : dir + '/index.html', min: a, max: b, skills: [...sk] }; }); }));
  const games = SUBJECTS.flatMap(s => s.sections.flatMap(x => x.items)).filter(i => i.path);
  return { LEVELS, SKILLS, LANGS, SUBJECTS, WHYS, games };
})();
