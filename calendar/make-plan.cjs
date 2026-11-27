// Builds calendar\christmas-plan.md and calendar\christmas-plan.ics from the schedule below.
// Run:  node calendar\make-plan.cjs   (it also checks dates, order and make nights, and prints any problem)
const fs = require('fs'), crypto = require('crypto'), path = require('path');
const ROOT = 'D:/Reegan/anime-shorts', OUT = ROOT + '/calendar';
const DAY = 864e5;
const d = (s) => new Date(s + 'T00:00:00Z');
const iso = (t) => t.toISOString().slice(0, 10);
const add = (s, n) => iso(new Date(d(s).getTime() + n * DAY));
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const nice = (s) => { const t = d(s); return `${WD[t.getUTCDay()]} ${t.getUTCDate()} ${MO[t.getUTCMonth()]}`; };
const short = (s) => { const t = d(s); return `${t.getUTCDate()} ${MO[t.getUTCMonth()]}`; };

const story = (f) => `stories\\${f}.txt`;
const ex = (cat, name, file, status) => ({ cat, name, file: story(file), status });
const nw = (cat, name, angle) => ({ cat, name, angle, status: 'new' });
const lg = (cat, name, fileOrAngle, built) => built ? { cat, name, file: story(fileOrAngle), status: 'long' } : { cat, name, angle: fileOrAngle, status: 'long' };

// ---- 1 PM: a mix, in this order: JJK, Naruto, Black Clover, Bleach, the latest anime ----
const mix = {
  'Jujutsu Kaisen': [
    ex('Jujutsu Kaisen', 'Why Gojo Covers His Eyes', 'jujutsu-kaisen\\gojo-blindfold', 'ready'),
    nw('Jujutsu Kaisen', "JJK: Gojo's Infinity", 'Why nothing can touch him'),
    nw('Jujutsu Kaisen', 'JJK: Hollow Purple', 'What happens when Blue and Red combine'),
    nw('Jujutsu Kaisen', 'JJK: Black Flash', 'A hit timed to a millionth of a second'),
    nw('Jujutsu Kaisen', "JJK: Sukuna's Twenty Fingers", 'Why his power was split'),
  ],
  Naruto: [
    ex('Naruto', 'P1-02 Mangekyō', 'naruto\\naruto-p1-02-mangekyo', 'recut'),
    ex('Naruto', 'P1-03 Amaterasu', 'naruto\\naruto-p1-03-amaterasu', 'recut'),
    ex('Naruto', 'P1-04 Tsukuyomi', 'naruto\\naruto-p1-04-tsukuyomi', 'recut'),
    ex('Naruto', 'P1-05 Susanoo', 'naruto\\naruto-p1-05-susanoo', 'recut'),
    ex('Naruto', 'P1-06 Chidori', 'naruto\\naruto-p1-06-chidori', 'recut'),
    ex('Naruto', 'P1-07 Sharingan vs Byakugan', 'naruto\\naruto-p1-07-sharingan-vs-byakugan', 'recut'),
  ],
  'Black Clover': [
    nw('Black Clover', "Black Clover: Asta's Anti-Magic", 'How a boy with no magic cancels any spell'),
    nw('Black Clover', 'Black Clover: The Five-Leaf Grimoire', "Why Asta's grimoire is so different"),
    nw('Black Clover', "Black Clover: Yuno's Four-Leaf Grimoire", "The wind mage who is Asta's greatest rival"),
    nw('Black Clover', 'Black Clover: Liebe', "The devil living inside Asta's grimoire"),
    nw('Black Clover', 'Black Clover: The Dark Triad', 'Dante, Vanica and Zenon, and their link to devils'),
    nw('Black Clover', 'Black Clover: Devil Union', 'How a human and a devil fight as one'),
  ],
  Bleach: [
    nw('Bleach', 'Bleach: Every Zanpakuto Has a Spirit', 'Why a sword talks back'),
    nw('Bleach', "Bleach: Ichigo's Hollow Mask", 'Borrowing power from the enemy inside'),
    nw('Bleach', 'Bleach: Getsuga Tensho', "Ichigo's signature attack, and its final form"),
    nw('Bleach', "Bleach: Aizen's Kyoka Suigetsu", 'Total control of all five senses'),
    nw('Bleach', "Bleach: Byakuya's Senbonzakura", 'A sword that becomes a thousand blades'),
  ],
  'Latest anime': [
    nw('Latest anime', 'Dragon Ball: Beerus', 'Why even gods fear the God of Destruction'),
    nw('Latest anime', 'Dragon Ball: Super Saiyan God', 'The ritual that takes six Saiyans'),
    nw('Latest anime', 'Dragon Ball: Golden Frieza', 'How Frieza came back stronger'),
    nw('Latest anime', "Tokyo Revengers: Takemichi's Time Leaps", 'How a handshake sends him back in time'),
    nw('Latest anime', 'Latest pick 1', 'Chosen on the Monday check before it, from the newest episodes'),
    nw('Latest anime', 'Latest pick 2', 'Chosen on the Monday check before it, from the newest episodes'),
  ],
};
const ORDER = ['Jujutsu Kaisen', 'Naruto', 'Black Clover', 'Bleach', 'Latest anime'];

// ---- One-off 1 PM Shorts: they take that day's turn, and the mix carries on after them ----
const oneOff = {};

// ---- 7 PM: One Piece every day ----
const op = (name, angle) => nw('One Piece', name, angle);
const onePiece = [
  ex('One Piece', "One Piece: Luffy's Gears", 'one-piece\\op-luffy-gears', 'ready'),
  op('One Piece: Gear Second', 'Pumping blood like an engine for speed'),
  op('One Piece: Gear Third', 'Blowing air into his bones for giant attacks'),
  op('One Piece: Gear Fourth', 'Boundman, Tankman and Snakeman'),
  op('One Piece: Gear Fifth', 'The Hito Hito no Mi, Model: Nika (Human-Human Fruit, Model: Nika)'),
  op('One Piece: Observation Haki', 'Sensing attacks, and seeing the future'),
  op('One Piece: Armament Haki', 'Hardening, and hitting from the inside'),
  op("One Piece: Conqueror's Haki", 'The power of kings, and why so few have it'),
  op('One Piece: The Three Types of Devil Fruit', 'Paramecia, Zoan and Logia'),
  op("One Piece: Why Devil Fruit Users Can't Swim", 'The sea, and the stone that copies it'),
  op('One Piece: Mythical Zoans', 'The rarest fruits of all'),
  op('One Piece: SMILE Fruits', "Fake fruits, and the price Kaido's army paid"),
  op('One Piece: Devil Fruit Awakening', 'What awakening unlocks, and who has done it'),
  op('One Piece: The Legendary Swords', 'Supreme, Great and Skillful Grade blades'),
  op("One Piece: Mihawk's Yoru", "The world's strongest swordsman's blade"),
  op("One Piece: Zoro's Enma", 'The sword that drains its user'),
  op("Devil Fruit: Luffy's Gomu Gomu no Mi (Gum-Gum Fruit)", 'The fruit with a secret name'),
  op("Devil Fruit: Ace's Mera Mera no Mi (Flame-Flame Fruit)", 'Fire that passed from brother to brother'),
  op("Devil Fruit: Whitebeard's Gura Gura no Mi (Tremor-Tremor Fruit)", 'The power that can shake the world'),
  op("Devil Fruit: Law's Ope Ope no Mi (Op-Op Fruit)", 'The ultimate fruit, and its deadliest move'),
  op("Devil Fruit: Blackbeard's Yami Yami no Mi (Dark-Dark Fruit)", 'Darkness that pulls everything in'),
  op("Devil Fruit: Akainu's Magu Magu no Mi (Mag-Mag Fruit)", 'Why magma beats fire'),
  op("Devil Fruit: Kizaru's Pika Pika no Mi (Glint-Glint Fruit)", 'Moving at the speed of light'),
  op("Devil Fruit: Aokiji's Hie Hie no Mi (Chilly-Chilly Fruit)", 'Freezing a whole sea'),
  op("Devil Fruit: Enel's Goro Goro no Mi (Rumble-Rumble Fruit)", 'The self-made god of lightning'),
  op("Devil Fruit: Crocodile's Suna Suna no Mi (Sand-Sand Fruit)", 'Sand that drains the water from anything'),
  op("Devil Fruit: Smoker's Moku Moku no Mi (Smoke-Smoke Fruit)", 'The Marine made of smoke'),
  op("Devil Fruit: Buggy's Bara Bara no Mi (Chop-Chop Fruit)", 'Why a clown is immune to swords'),
  op("Devil Fruit: Robin's Hana Hana no Mi (Flower-Flower Fruit)", 'Arms that bloom anywhere'),
  op("Devil Fruit: Chopper's Hito Hito no Mi (Human-Human Fruit)", 'A reindeer who ate the human fruit'),
  op("Devil Fruit: Marco's Tori Tori no Mi, Model: Phoenix (Bird-Bird Fruit)", 'Blue flames that heal'),
  op("Devil Fruit: Doflamingo's Ito Ito no Mi (String-String Fruit)", 'Strings that control people'),
  op("Devil Fruit: Katakuri's Mochi Mochi no Mi (Mochi-Mochi Fruit)", 'The Paramecia that acts like a Logia'),
  op("Devil Fruit: Big Mom's Soru Soru no Mi (Soul-Soul Fruit)", 'Taking years from people\'s lives'),
  op("Devil Fruit: Kuma's Nikyu Nikyu no Mi (Paw-Paw Fruit)", 'Paws that push away anything, even pain'),
  op("Devil Fruit: Bartolomeo's Bari Bari no Mi (Barrier-Barrier Fruit)", 'The barrier nobody can break'),
  op("Devil Fruit: Kaido's Uo Uo no Mi (Fish-Fish Fruit, Model: Azure Dragon)", 'The dragon nobody could beat'),
  op('One Piece: The Strongest Devil Fruit', 'Christmas vote: viewers pick the winner'),
];

// ---- Long videos: Saturdays at 1 PM and Christmas Day ----
const longs = {
  '2026-11-28': lg('Naruto', 'L2 Every Sharingan Power', 'naruto-long\\naruto-long-02-sharingan', true),
  '2026-12-05': lg('One Piece', "OP1 One Piece's Power System, Fully Explained", 'Haki, Devil Fruits and the legendary swords, in one guide'),
  '2026-12-12': lg('Naruto', 'L3 Most Powerful Techniques', 'naruto-long\\naruto-long-03-powerful-techniques', true),
  '2026-12-19': lg('One Piece', 'OP2 Every One Piece Arc, Part 1', 'Island by island, from Romance Dawn to Skypiea'),
  '2026-12-25': lg('One Piece', 'OP3 Every One Piece Arc, Part 2', 'Christmas special: from Water 7 to Marineford'),
};

// ---- Already up: 19 to 23 Nov ----
const history = {
  '2026-11-19': { pm1: ex('Naruto', 'P1-01 Sharingan', 'naruto\\uploaded\\naruto-p1-01-sharingan', 'ready') },
  '2026-11-20': {
    pm1: ex('Fullmetal Alchemist', 'Fullmetal Alchemist: Equivalent Exchange', 'fullmetal-alchemist\\uploaded\\fma-equivalent-exchange', 'ready'),
    pm7: ex('Jujutsu Kaisen', 'JJK: Domain Expansion', 'jujutsu-kaisen\\uploaded\\jjk-domain-expansion', 'ready'),
  },
  '2026-11-21': {
    pm1: { ...lg('Naruto', "L1 Naruto's Power System", 'naruto-long\\uploaded\\naruto-long-01-power-system', true), status: 'ready', long: true },
    pm7: ex('One Piece', 'One Piece: The Power System', 'one-piece\\uploaded\\op-power-system', 'ready'),
  },
  '2026-11-22': { pm1: ex('Bleach', 'Bleach: Shikai vs Bankai', 'bleach\\uploaded\\bleach-zanpakuto-powers', 'ready') },
  '2026-11-23': { pm7: { ...ex('One Piece', 'One Piece: The Three Kinds of Haki', 'one-piece\\uploaded\\op-three-haki', 'ready'), note: 'went up in the morning' } },
};

// ---- Tomorrow, 24 Nov: the new stories ----
const fixed = {
  '2026-11-24': {
    pm1: ex('The Seven Deadly Sins', 'Seven Deadly Sins: Escanor', 'seven-deadly-sins\\sds-escanor', 'ready'),
  },
};

// ---- Build the schedule ----
const START = '2026-11-24', END = '2026-12-25';
const days = []; for (let s = START; s <= END; s = add(s, 1)) days.push(s);
const sched = { ...history };
const left = Object.fromEntries(ORDER.map((k) => [k, mix[k].slice()]));
let turn = 1, o = 0; // the mix restarts with Naruto on 25 Nov
const opMain = onePiece.slice(0, -1), opXmas = onePiece[onePiece.length - 1];
for (const day of days) {
  let pm1 = (fixed[day] && fixed[day].pm1) || longs[day];
  if (!pm1) { const cat = ORDER[turn++ % ORDER.length]; pm1 = oneOff[day] || left[cat].shift(); if (!pm1) throw new Error('ran out of ' + cat + ' on ' + day); }
  sched[day] = { pm1, pm7: day === END ? opXmas : opMain[o++] };
}
const problems = [];
// what doesn't fit before Christmas
const afterXmas = [...opMain.slice(o), ...ORDER.flatMap((k) => left[k])];
const allDays = [...Object.keys(history), ...days];
const items = (day) => [sched[day].pm1, sched[day].pm7, sched[day].extra].filter(Boolean);
const liveOf = (name) => { const x = allDays.find((y) => items(y).some((it) => it.name === name)); if (!x) throw new Error('no video ' + name); return x; };

// make night: 2 nights before, except where there isn't time
const makeOverride = {
  'P1-02 Mangekyō': '2026-11-21',
};
const makeNight = (it, day) => makeOverride[it.name] || add(day, -2);
const makes = {};
for (const day of allDays) for (const it of items(day)) { if (it.status === 'ready') continue; const n = makeNight(it, day); (makes[n] = makes[n] || []).push(it); }

const tonight = {
  '2026-11-19': 'P1-01 went up ✔. **Confirm batch 1** (section 7)',
  '2026-11-20': 'Domain Expansion and Fullmetal Alchemist went up ✔. L1 and the One Piece Shorts moved a day later',
  '2026-11-21': 'L1 and One Piece: The Power System went up ✔. **Confirm batch 2**. Set L1 as the Related video on the Naruto Shorts',
  '2026-11-22': 'Bleach: Shikai vs Bankai went up ✔ (instead of P1-02, which moves to 25 Nov)',
  '2026-11-23': 'Three Kinds of Haki went up this morning ✔. **Monday check** (target: 84 subscribers; about 32-35 now). **Confirm batch 3**. Escanor and Luffy\'s Gears are made for tomorrow',
  '2026-11-28': 'Set L2 as the Related video on the Naruto Shorts',
  '2026-11-30': '**Monday check** (target: 175 subscribers, 50 long-video hours). **Confirm batch 4**. Finish the L3 fact-check',
  '2026-12-05': 'Set OP1 as the Related video on every One Piece Short',
  '2026-12-07': '**Monday check** (target: 266 subscribers, 200 long-video hours). **Confirm batch 5**. Choose Latest pick 1',
  '2026-12-12': 'Set L3 as the Related video on the Naruto Shorts',
  '2026-12-14': '**Monday check** (target: 357 subscribers, 500 long-video hours). **Confirm batch 6**',
  '2026-12-19': 'Set OP2 as the Related video on the One Piece Shorts',
  '2026-12-21': '**Monday check** (target: 448 subscribers, 1,000 long-video hours)',
  '2026-12-25': '**Christmas check** (target: 500 subscribers, 1,500 long-video hours). Set OP3 as the Related video on the One Piece Shorts',
};

// ---- Batches: each one is confirmed before its first make night ----
const confirms = ['2026-11-19', '2026-11-21', '2026-11-23', '2026-11-30', '2026-12-07', '2026-12-14'];
const allMade = Object.entries(makes).flatMap(([n, its]) => its.map((it) => ({ it, n })));
const batches = confirms.map((c, i) => {
  const next = confirms[i + 1] || '9999-12-31';
  const its = allMade.filter((x) => x.n >= c && x.n < next).map((x) => x.it).filter((it) => it.status !== 'long' || !it.file || it.name.startsWith('L3'));
  return { c, its };
});
const covered = new Set(batches.flatMap((b) => b.its.map((it) => it.name)));
for (const x of allMade) if (x.n < confirms[0]) problems.push(`${x.it.name} is made before batch 1`);
for (const x of allMade) if (x.it.status !== 'long' && !covered.has(x.it.name)) problems.push(`${x.it.name} is in no batch`);
const describe = (its) => {
  const groups = {};
  for (const it of its) { const k = it.status === 'long' ? it.name.split(' ')[0] : it.status === 'recut' ? 'Naruto shorter cut' : it.cat; (groups[k] = groups[k] || []).push(it); }
  return Object.entries(groups).map(([k, g]) => /^(L|OP)\d$/.test(k) ? (k === 'L3' ? 'L3 scenes' : k) : (k === 'Naruto shorter cut' ? `${g.length} Naruto shorter cut${g.length > 1 ? 's' : ''}` : `${g.length} ${k} Short${g.length > 1 ? 's' : ''}`)).join(', ');
};
const batchRows = batches.map((b, i) => { const first = b.its.map((it) => liveOf(it.name)).sort()[0]; return `| ${i + 1} | ${nice(b.c)} | ${describe(b.its)} | ${first ? nice(first) : '—'} |`; }).join('\n');

// ---- Characters ----
const chars = [
  ['Monkey D. Luffy', 'One Piece: The Power System'], ['Dracule Mihawk', "One Piece: Mihawk's Yoru"], ['Roronoa Zoro', "One Piece: Zoro's Enma"], ['Portgas D. Ace', "Devil Fruit: Ace's Mera Mera no Mi (Flame-Flame Fruit)"],
  ['Edward Newgate (Whitebeard)', "Devil Fruit: Whitebeard's Gura Gura no Mi (Tremor-Tremor Fruit)"], ['Trafalgar D. Water Law', "Devil Fruit: Law's Ope Ope no Mi (Op-Op Fruit)"], ['Marshall D. Teach (Blackbeard)', "Devil Fruit: Blackbeard's Yami Yami no Mi (Dark-Dark Fruit)"],
  ['Sakazuki (Akainu)', "Devil Fruit: Akainu's Magu Magu no Mi (Mag-Mag Fruit)"], ['Borsalino (Kizaru)', "Devil Fruit: Kizaru's Pika Pika no Mi (Glint-Glint Fruit)"], ['Kuzan (Aokiji)', "Devil Fruit: Aokiji's Hie Hie no Mi (Chilly-Chilly Fruit)"],
  ['Enel', "Devil Fruit: Enel's Goro Goro no Mi (Rumble-Rumble Fruit)"], ['Sir Crocodile', "Devil Fruit: Crocodile's Suna Suna no Mi (Sand-Sand Fruit)"], ['Smoker', "Devil Fruit: Smoker's Moku Moku no Mi (Smoke-Smoke Fruit)"],
  ['Buggy', "Devil Fruit: Buggy's Bara Bara no Mi (Chop-Chop Fruit)"], ['Nico Robin', "Devil Fruit: Robin's Hana Hana no Mi (Flower-Flower Fruit)"], ['Tony Tony Chopper', "Devil Fruit: Chopper's Hito Hito no Mi (Human-Human Fruit)"],
  ['Marco', "Devil Fruit: Marco's Tori Tori no Mi, Model: Phoenix (Bird-Bird Fruit)"], ['Donquixote Doflamingo', "Devil Fruit: Doflamingo's Ito Ito no Mi (String-String Fruit)"], ['Charlotte Katakuri', "Devil Fruit: Katakuri's Mochi Mochi no Mi (Mochi-Mochi Fruit)"],
  ['Charlotte Katakuri', 'One Piece: The Three Kinds of Haki'], ['Charlotte Linlin (Big Mom)', "Devil Fruit: Big Mom's Soru Soru no Mi (Soul-Soul Fruit)"], ['Bartholomew Kuma', "Devil Fruit: Kuma's Nikyu Nikyu no Mi (Paw-Paw Fruit)"], ['Bartolomeo', "Devil Fruit: Bartolomeo's Bari Bari no Mi (Barrier-Barrier Fruit)"],
  ['Kaido', "Devil Fruit: Kaido's Uo Uo no Mi (Fish-Fish Fruit, Model: Azure Dragon)"], ['Nami, Usopp and Vinsmoke Sanji', 'OP2 Every One Piece Arc, Part 1'],
  ['Edward Elric and Alphonse Elric', 'Fullmetal Alchemist: Equivalent Exchange'], ['Ryomen Sukuna', "JJK: Sukuna's Twenty Fingers"], ['Yuji Itadori', 'JJK: Black Flash'], ['Asta', "Black Clover: Asta's Anti-Magic"], ['Yuno', "Black Clover: Yuno's Four-Leaf Grimoire"],
  ['Liebe', 'Black Clover: Liebe'], ['Dante, Vanica and Zenon Zogratis', 'Black Clover: The Dark Triad'], ['Ichigo Kurosaki', "Bleach: Ichigo's Hollow Mask"], ['Sosuke Aizen', "Bleach: Aizen's Kyoka Suigetsu"],
  ['Byakuya Kuchiki', "Bleach: Byakuya's Senbonzakura"], ['Beerus', 'Dragon Ball: Beerus'], ['Son Goku', 'Dragon Ball: Super Saiyan God'], ['Frieza', 'Dragon Ball: Golden Frieza'],
  ['Takemichi Hanagaki', "Tokyo Revengers: Takemichi's Time Leaps"],
];
const scheduled = (name) => allDays.some((y) => items(y).some((it) => it.name === name));
const charRows = chars.filter(([, u]) => scheduled(u)).map(([n, u]) => [n, u, liveOf(u)]).sort((a, b) => a[2].localeCompare(b[2])).map(([n, u, live]) => `| **${n}** | ${u} | ${nice(live)} | ${nice(add(live, -3) < '2026-11-19' ? '2026-11-19' : add(live, -3))} | ☐ |`).join('\n');

// ---- Tables ----
const tag = (it) => it.status === 'new' ? ' (new)' : it.status === 'recut' ? ' (shorter cut)' : it.status === 'long' || it.long ? ' (long video)' : '';
const cell = (it) => it ? `**${it.name}**${tag(it)}` : '—';
const row = (day) => {
  const s = sched[day];
  const a = s ? cell(s.pm1) : '—';
  const b = s ? cell(s.pm7) + (s.extra ? `, then 8 PM ${cell(s.extra)}` : '') : '—';
  const m = (makes[day] || []).map((it) => it.name).join(', ') || '—';
  return `| ${nice(day)} | ${a} | ${b} | ${m} | ${tonight[day] || '—'} | ☐ |`;
};
const table = (from, to) => { const r = []; for (let s = from; s <= to; s = add(s, 1)) r.push(row(s)); return ['| Day | 1 PM live | 7 PM live | Make + test tonight | Also tonight | Done |', '|---|---|---|---|---|---|', ...r].join('\n'); };
const newRows = [];
for (const day of allDays) for (const [slot, it] of [['1 PM', sched[day].pm1], ['7 PM', sched[day].pm7], ['8 PM', sched[day].extra]]) if (it && it.angle) newRows.push(`| ${it.name} | ${it.angle} | ${nice(day)} ${slot} |`);

const md = `# Christmas plan: Hissatsu Anime, 18 November – 25 December 2026

India time. **You test every video before it goes up.**
**You only need to be here at night.** Everything is done in one night routine, and the videos go live by themselves at 1 PM and 7 PM.

## 1. The goal

| | Now (17 Nov) | Christmas target | 1 February target | Why |
|---|---|---|---|---|
| Subscribers | 19 | **500** | **1,000** | Both monetization stages need these |
| Long-video watch hours | 0 | **1,500** | **4,000** | The realistic route to ad revenue. Shorts watch hours don't count |
| Views per Short | 975 | **2,300** | Keep growing | This is what 500 subscribers needs at two uploads a day |
| Stayed to watch | 54.6% | **55% or more** | 55% or more | Shows that the opening works |
| Average % viewed | 53.0% | **60% or more** | 60% or more | Shows that the video holds viewers |

**YouTube will not pay before Christmas.** Review takes about a month, and payment comes the month after earning. The target is to reach **1,000 subscribers and 4,000 long-video hours and apply before 1 February 2027**, when new channels will need 8,000 hours or 20 million Shorts views. For money before Christmas, sell custom animated videos to clients as separate work.

**The two daily uploads**

| Time | What goes up |
|---|---|
| **1 PM** | A mix, in turn: Jujutsu Kaisen, Naruto, Black Clover, Bleach, then the latest anime |
| **7 PM** | One Piece, every day |
| **1 PM Saturday + Christmas Day** | A long video instead of the mix |

**Names:** every script says a character's full name, and the narrator must say it correctly; respellings go in \`pronunciations.txt\`. Every Devil Fruit is named in Japanese and English, for example *Luffy's Gomu Gomu no Mi, the Gum-Gum Fruit*. English fruit names follow the official translation, so confirm each one at the fact-check.

**Every Short must make sense on its own and end on a question.** YouTube ranks each video for each viewer, and most people meet a Short in the feed without seeing what came before it. So no Short ends with *"Next: ..."*: the shorter Naruto cuts drop that line too.

## 2. Every video, step by step

| Step | When | What to do | How |
|---|---|---|---|
| **1. Write** | On the batch day (section 7) | Read the scripts from Claude Code and confirm them | Every Short: hook of 10 words or fewer, 25 to 40 seconds |
| **2. Make** | **At night, 2 days before** it goes live (see the *Make + test tonight* column) | Make the video | \`make-video.bat stories\\<anime>\\<video>.txt\` → \`out\\<video>\\\` |
| **3. Test** | Right after making it | Watch the whole video once | Use the test list in section 3 |
| **4. Fix** | If something is wrong | Tell Claude Code **the video, the second, and what looks wrong**. After the fix, make it again and test again | If a video isn't ready, post the next one that passed its test and move this one later. Never post a weak video just to fill a slot |
| **5. Schedule** | **The night before** | Schedule it on YouTube and Instagram | Use the upload list in section 4 |
| **6. Live** | **1 PM / 7 PM, by itself** | Nothing to do | YouTube and Instagram publish it on time |
| **7. Reply** | **That night** | Check both went live, pin the comment, answer every comment, share the Reel to your Story | The pinned comment is in \`UPLOAD.txt\` |
| **8. Done** | **That night** | Move the story file into its \`uploaded\` folder and tick **Done** below | For example \`stories\\one-piece\\uploaded\\\` |

## 3. Test list (step 3)

| Check | Good | If not |
|---|---|---|
| Hook | The first line has 10 words or fewer and makes you want the answer | Fix (step 4) |
| Names | Every character is said by their **full name** (Satoru Gojo, Monkey D. Luffy), and the narrator says it correctly | Fix: add the name to \`pronunciations.txt\` |
| Devil Fruits | Every fruit is named in **Japanese and English** (Gomu Gomu no Mi, the Gum-Gum Fruit) | Fix |
| Length | 25 to 40 seconds | Fix |
| Works alone | Someone who never saw the earlier videos still understands it | Fix |
| Facts | Every fact matches the anime or manga, and nothing goes past the newest aired episode | Fix |
| Characters | Everyone looks right, nobody is missing, nothing is cut off | Fix |
| Words | Captions and on-screen text are readable and spelled right | Fix |
| Sound | The voice is clear, names are said correctly, music is not too loud | Fix: names go in \`pronunciations.txt\` |
| Ending | The last line is a question viewers want to answer | Fix |
| Cover | The cover text is big, readable and spelled right | Fix |
| Story check | \`check-story.bat <story.txt>\` shows no errors | Fix |

**Long videos also need:** chapters in the description, an end screen in the last 20 seconds, and a thumbnail that is readable at small size.

## 4. Upload list (step 5)

| | YouTube Short | Instagram Reel |
|---|---|---|
| Video | \`out\\<video>\\<video>.mp4\` | The same video |
| Title, description, tags | Copy them from \`youtube\\youtube.txt\`. \`UPLOAD.txt\` in the same folder lists every step | Caption from \`instagram\\caption.txt\` |
| Cover | \`youtube\\thumbnail.jpg\` | \`instagram\\cover.jpg\` |
| Subtitles | \`youtube\\captions.srt\` | Already in the video |
| Playlist / extra | The playlist for that anime (make **Naruto Explained**, **One Piece Explained**, **Black Clover Explained**, **Bleach Explained** and **Dragon Ball Explained**). If Studio offers a Shorts **series**, add each Short to its series too. Related video: **the newest long video for that anime**, or the newest long video | Share to your Story the next night |
| Time | Schedule **1:00 PM** or **7:00 PM** | Schedule the same time (see below) |
| Never | Re-upload a Short that's already up | |

**Long videos are YouTube only.** Follow the end-screen and Related-video steps in that video's \`UPLOAD.txt\`.

### Scheduling on Instagram

| Try | What to do |
|---|---|
| **1. In the app** | Make the Reel as usual. On the last screen open **More options** or **Advanced settings**, turn on **Schedule**, and pick the date and time |
| **2. Switch the account (free)** | If there is no Schedule button: Profile → ☰ menu → **Account type and tools** → **Switch to professional account** → choose **Creator**. Then try 1 again |
| **3. On the computer** | Open **business.facebook.com** (Meta Business Suite) → **Planner** or **Content** → create a **Reel** → **Schedule** |
| **4. If nothing works** | Post **one Reel each night** by hand during the night routine. YouTube stays scheduled as normal |

## 5. The night routine (about 1 hour)

Do these in this order, so the computer makes the videos while you do the rest.

| Order | What | Where |
|---|---|---|
| **1** | **Start making** the videos in tonight's *Make + test* column | \`make-video.bat\` |
| **2** | **Reply:** check today's two videos went live, pin the comment, answer every comment | YouTube and Instagram |
| **3** | **Schedule tomorrow's two videos** for 1 PM and 7 PM | YouTube and Instagram |
| **4** | **Test** tonight's new videos | Section 3 |
| **5** | Move today's story files to \`uploaded\` and tick **Done** | Section 6 |

## 6. Day by day

Tick **Done** at night, when the day's videos are live.

### This week

${table('2026-11-18', '2026-11-22')}

### Week of 23 November

${table('2026-11-23', '2026-11-29')}

### Week of 30 November

${table('2026-11-30', '2026-12-06')}

### Week of 7 December

${table('2026-12-07', '2026-12-13')}

### Week of 14 December

${table('2026-12-14', '2026-12-20')}

### Week of 21 December

${table('2026-12-21', '2026-12-25')}

## 7. New videos

Claude Code drafts the scripts. You confirm them on the batch day, then Claude Code builds the scenes.

| Batch | Confirm on | Videos | First one goes live |
|---|---|---|---|
${batchRows}

**L3** is written but waits for your fact-check. Finish it by ${nice('2026-11-30')} so its scenes can be built.

| Rule | What to do |
|---|---|
| **No spoilers** | Only use what has already aired in the anime. Check the newest episode on the day you confirm the script |
| **Devil Union** | Keep this Short only if the power has been shown in the Black Clover anime by the day you confirm it. If it hasn't, swap in another Black Clover power |
| **Latest anime** | The two *Latest pick* slots are chosen on the Monday check before them, from the newest episodes |
| **A big new episode** | Any Short can be swapped for a hot topic, if its script is confirmed at least 3 days before it goes live |
| **A character isn't ready** | Show the power with the fruit, the sword or a silhouette instead. Don't hold the video back |

| Video | The idea | Goes live |
|---|---|---|
${newRows.join('\n')}

## 8. Characters to build

Already built: Naruto Uzumaki, Sasuke Uchiha, Kakashi Hatake, Sakura Haruno, Rock Lee, Minato Namikaze, Itachi Uchiha, Jiraiya, Might Guy, Yamato, Satoru Gojo and Gon Freecss.

| Character | First used in | First goes live | Ready by | Done |
|---|---|---|---|---|
${charRows}

## 9. Every Monday night (15 minutes)

| Do | Where |
|---|---|
| Export Content (last 28 days) with **engaged views, stayed to watch, average % viewed, subscribers and watch time** | YouTube Studio → Analytics → Advanced mode |
| Screenshot the **retention graph** of the week's best and worst Short | YouTube Studio → the video → Analytics → Engagement |
| Export or screenshot **each Reel's insights** | Meta Business Suite or the Instagram app |
| Put the files in \`Report\\\` and tell Claude Code | This project |
| Compare with the targets in section 6 | Section 6 |
| Compare the five 1 PM anime: give the best one more slots | Tell Claude Code which one |

## 10. Calendar

\`calendar\\christmas-plan.ics\` has **one reminder each night at 10 PM** with that night's whole list, so it doesn't clash with the Ren & Yuki reminder at 9 PM. In Google Calendar on a computer: Settings → **Add calendar → Create new calendar** (*Hissatsu Christmas*) → **Import & export → Import** → choose the file and that calendar. If you imported an earlier version, delete that calendar first so reminders don't repeat.

This plan is made by \`calendar\\make-plan.cjs\`. Ask Claude Code to change the schedule there, so every date stays in step.

**After Christmas:** post **L4 The Rinnegan and the Six Paths of Pain** (promised at the end of L3, now Sat 26 Dec), Caesar Clown's Gasu Gasu no Mi (Gas-Gas Fruit), ${afterXmas.map((it) => it.name).join(', ')}, Every One Piece Arc Part 3 (Fish-Man Island onwards), the rest of the Naruto shorter cuts (P1-08 to P2-11), Gon's Jajanken, and more Devil Fruit Shorts. Keep posting until you reach 1,000 subscribers and 4,000 long-video hours, then apply straight away.
`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'christmas-plan.md'), md, 'utf8');

// ---- Calendar ----
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = (line) => { const out = []; let cur = '', bytes = 0; for (const ch of line) { const n = Buffer.byteLength(ch); if (bytes + n > 75) { out.push(cur); cur = ' '; bytes = 1; } cur += ch; bytes += n; } out.push(cur); return out.join('\r\n'); };
const plain = (s) => s.replace(/\*\*/g, '');
const ev = [];
for (const day of allDays) {
  const parts = [];
  const mk = makes[day] || [];
  parts.push(mk.length ? '1. START MAKING:\n' + mk.map((it) => `- ${it.name}: ${it.file ? 'make-video.bat ' + it.file : 'make-video.bat with the story file from Claude Code'}`).join('\n') : '1. Nothing to make tonight.');
  const s = sched[day];
  parts.push(`2. REPLY: check today's videos went live (${items(day).map((it) => it.name).join(', ')}). Pin the comment from UPLOAD.txt, answer every comment, share the Reels to your Story.`);
  const n = sched[add(day, 1)];
  const slots = n ? [n.pm1 && `1:00 PM ${n.pm1.name}${n.pm1.status === 'long' || n.pm1.long ? ' (long video: YouTube only)' : ''}`, n.pm7 && `7:00 PM ${n.pm7.name}`].filter(Boolean) : [];
  parts.push(slots.length ? `3. SCHEDULE TOMORROW on YouTube and Instagram: ${slots.join(', ')}.` : '3. Nothing to schedule: the Christmas plan is finished.');
  parts.push(mk.length ? "4. TEST tonight's videos (calendar\\christmas-plan.md section 3). A problem? Tell Claude Code the video, the second and what looks wrong." : '4. Nothing to test tonight.');
  parts.push("5. Move today's story files into the uploaded folder and tick Done.");
  if (tonight[day]) parts.push('TONIGHT ALSO: ' + plain(tonight[day]) + '.');
  const stamp = day.replace(/-/g, '');
  ev.push(['BEGIN:VEVENT', `UID:${crypto.createHash('sha1').update(day).digest('hex').slice(0, 16)}@hissatsu-xmas`, 'DTSTAMP:20261119T060000Z', `DTSTART;TZID=Asia/Kolkata:${stamp}T220000`, `DTEND;TZID=Asia/Kolkata:${stamp}T230000`, 'SUMMARY:Hissatsu Anime night routine', 'DESCRIPTION:' + esc(parts.join('\n\n')), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hissatsu Anime night routine', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].map(fold).join('\r\n'));
}
const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hissatsu Anime//Christmas plan//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Hissatsu Christmas', 'X-WR-TIMEZONE:Asia/Kolkata', 'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE', ...ev, 'END:VCALENDAR', ''].join('\r\n');
fs.writeFileSync(path.join(OUT, 'christmas-plan.ics'), ics, 'utf8');

// ---- Checks ----
const names = allDays.flatMap((x) => items(x).map((it) => it.name));
if (new Set(names).size !== names.length) problems.push('a video is scheduled twice');
for (const day of days) { if (!sched[day].pm1 || !sched[day].pm7) problems.push('missing slot ' + day); }
for (const [n, its] of Object.entries(makes)) for (const it of its) { const live = liveOf(it.name); if (n > live) problems.push(`${it.name} is made after it goes live`); }
for (const x of Object.keys(longs)) if (d(x).getUTCDay() !== 6 && x !== '2026-12-25') problems.push('long video not on a Saturday: ' + x);
for (const it of [...Object.values(mix).flat(), ...Object.values(longs), ...Object.values(history).flatMap((h) => Object.values(h))]) if (it.file && !fs.existsSync(ROOT + '/' + it.file.replace(/\\/g, '/'))) problems.push('missing story ' + it.file);
const count = (f) => names.filter((n) => f(allDays.flatMap(items).find((it) => it.name === n))).length;
console.log({ uploads: names.length, shorts: count((it) => it.status !== 'long'), longs: count((it) => it.status === 'long'), newShorts: count((it) => it.status === 'new'), recuts: count((it) => it.status === 'recut'), ready: count((it) => it.status === 'ready'), characters: chars.length, events: ev.length, problems });
