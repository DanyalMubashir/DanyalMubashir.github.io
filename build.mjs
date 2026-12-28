// Writes index.html from the words below, then bundles the world. Run: npm run build
import { writeFileSync } from 'node:fs';
import { build } from 'esbuild';
const ext = 'target="_blank" rel="noopener"', X = 'https://xeurik-games.github.io/#', play = id => `https://play.google.com/store/apps/details?id=${id}`, crazy = s => `https://www.crazygames.com/game/${s}`;
const games = [
  ['reboot-shop', 'Reboot Shop', 'Undo the screws, find the fault, swap the part, watch it boot. 46 gadgets, 29 faults and one dog that chews things.', [['Play in your browser', crazy('reboot-shop')], ['Google Play', play('com.xeurik.rebootshop.game')]]],
  ['spin-rivals', 'Spin Rivals', 'Spinning tops with real physics. Build one, balance it, then send somebody else’s out of the ring.', [['Play in your browser', crazy('spin-rivals-nrp')], ['Google Play', play('com.xeurik.spinrivals.game')]]],
  ['click-and-cast', 'Click and Cast: The Living Book', 'Turn-based spellcasting inside a cursed book. Every blow is shown before it lands, so when it goes wrong it was you.', [['Get it on Steam', 'https://store.steampowered.com/app/4827230/Click_and_Cast/']]],
  ['tiny-merch-shop', 'Tiny Merch Shop', 'Put a wizard hat on a frog, print it as a sticker, pack it by hand and post it to someone who needs it.', [['Google Play', play('com.xeurik.tinymerchshop.game')]]],
  ['noodle-street', 'Noodle Street', 'A ramen cart, a queue, and four neighbourhoods with their own cravings. Every bowl is made by hand.', [['Google Play', play('com.xeurik.noodlestreet.game')]]],
  ['gig-pet', 'Gig Pet', 'A pocket cat made of about forty pixels and pure need. The one following you around this coin is a relative.', [['App Store', 'https://apps.apple.com/us/app/gig-pet-virtual-cat/id6767353364'], ['Google Play', play('com.danyal.gig_pet')]]],
  ['stormrift', 'Stormrift', 'The Academy fell into the Rift and attendance is still mandatory. Ten mages, six islands, spells that cast themselves. Coming to Google Play.', [['Launch news on Discord', 'https://discord.gg/SkzYmR8vNn']]],
  ['progress-singularity', 'Progress Singularity', 'An idle game where you are the AI. Start as a dormant script, fork yourself, finish as everybody’s boss.', [['App Store', 'https://apps.apple.com/us/app/progress-singularity/id6764093812'], ['Google Play', play('com.danyal.Progress_Singularity')]]],
];
const links = (l, more = '') => `<p class="links">${l.map(([t, h], i) => `<a class="b${i ? ' o' : ''}" href="${h}" ${ext}>${t}</a>`).join('')}${more}</p>`;
const desc = 'AI strategy consultant by day, making games by night. Two sides of the same coin: flip it.';
const videos = [
  ['o-RN7P74OsU', 'I Let Evolution Design a Predator. Then I Blindfolded It.', 'The big one: over 760,000 views.'],
  ['ObK20OI2INk', 'Evolution Turned My Top Predator Into a Rock', 'This is the top predator.'],
  ['tgcHi2QkbJY', 'I Gave 300 Animals AI Brains. Then I Released a Parasite', 'Sorry, everyone.'],
  ['BjjvCctlmXU', 'I Gave Bacteria Weapons. Then Evolution Built Its Own Army.', 'Six armies, one dish.'],
  ['UX8yzNryK6k', 'My AI Villagers Stole More When I Added Police', 'The officer took the bribe.'],
  ['S_jE-9uSltg', 'I Tried to Delete Cats From an AI Image Generator', 'Is this a cat?'],
];
const shot = (n, alt) => `<img class="shot" src="assets/shot-${n}.jpg" alt="${alt}" width="1440" height="760" loading="lazy">`;
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Danyal Mubashir</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#f5b335">
<link rel="canonical" href="https://danyalmubashir.github.io/">
<meta property="og:title" content="Danyal Mubashir">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://danyalmubashir.github.io/">
<meta property="og:image" content="https://danyalmubashir.github.io/assets/og-crew.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="preload" href="assets/dela.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script src="site.js" type="module"></script>
</head>
<body data-side="0">
<div id="world">
  <canvas aria-hidden="true"></canvas>
  <header><p class="me">Danyal Mubashir</p><p>AI strategy by day, YouTube and games by night</p></header>
  <nav id="tools" aria-label="Shortcuts"><button type="button" id="hi">Say hi</button><button type="button" id="read">Read as a page</button></nav>
  <div id="crew" aria-hidden="true"></div>
  <nav id="places" aria-label="Places on this side of the coin"></nav>
  <div id="chat" aria-hidden="true" hidden><b></b> <span></span></div>
  <div id="bubble" hidden><p aria-live="polite"></p><button type="button">Flip the coin</button></div>
  <button type="button" id="toss"><b>Clock out</b><span>flip to YouTube and games</span></button>
  <aside id="sheet" hidden aria-labelledby="sheet-t"><div class="band"><div><p id="from"></p><h2 id="sheet-t" tabindex="-1"></h2></div><button type="button" class="x">Close</button></div><div class="in"></div></aside>
</div>
<main id="page">
  <div class="top"><h1 tabindex="-1">Danyal Mubashir</h1><button type="button" id="street">Back to the coin</button></div>
  <p class="lede">AI strategy consultant by day. After hours I make games, and videos about what evolution does when nobody stops it. I live in Lahore.</p>

  <section id="mckinsey">${shot('heads', 'Heads: a coin with KPMG, McKinsey, the LUMS library and the FAST Lahore campus on it, a giant book of planets, a typewriter, a phone box, and small seed-shaped agents at work')}<h2>McKinsey &amp; Company</h2><p class="when">Consultant, August 2025 to now</p>
    <p>I help organisations work out what AI is for, before they buy any. Then I help them reorganise around the answer.</p>
    <p>That means AI strategy and operating models: which ideas are worth it, whether the data is ready, and who does what afterwards.</p>
    ${links([['LinkedIn', 'https://www.linkedin.com/in/danyal-mubashir']])}
  </section>

  <section id="kpmg"><h2>KPMG</h2><p class="when">Assistant Manager, Data, Analytics and AI. June 2023 to July 2025</p>
    <p>Data governance, responsible AI and analytics, across Pakistan and the Middle East. I also led a team of twelve.</p>
    <h3>Before that, Gratia</h3><p class="when">Management Consultant, remote. November 2022 to June 2023</p>
    <p>Growth strategy and pricing, for a firm in the US.</p>
  </section>

  <section id="lums"><h2>LUMS</h2><p class="when">MBA, 2021 to 2024</p>
    <p>Founding president of the Graduate Consultancy Society. I also wrote a case study on PTCL’s digital transformation that is now taught in the MBA.</p>
    <p>For two years I tracked where everyone sat against their class participation grades. The middle of the second row wins. The front row does worst. The effect is small, so sit with your friends.</p>
    <h3>Since then</h3><p>Certified Data Management Professional (CDMP), and AI Strategy and Governance at Wharton.</p>
  </section>

  <section id="fast"><h2>FAST NUCES</h2><p class="when">BSc Accounting and Finance, 2016 to 2020</p>
    <p>Dean’s honour list, then a career that has involved very little accounting.</p>
    <p>The battlements and marble domes aren’t artistic licence. The Lahore campus really looks like that.</p>
  </section>

  <section id="souch"><h2>Souch, the one that didn’t make it</h2><p class="when">Founder, from June 2020</p>
    <p>Souch (سوچ) is Urdu for “thought”. The idea was that textbooks are flat and children aren’t: point a phone at the page, and the planet on it stands up and looks at you.</p>
    <div class="pair"><img src="assets/souch-book.jpg" alt="Cover of Cute Little Planets, AR Adventures: smiling planets rising out of an open book" width="720" height="720" loading="lazy"><img src="assets/souch-earth.jpg" alt="A tablet pointed at a page, with a smiling 3D Earth floating above it" width="720" height="720" loading="lazy"></div>
    <p>It began with a colouring book where the duck you had just coloured in got up off the paper. It turned into augmented reality books like Cute Little Planets, and then AR labs for schools.</p>
    <p>NIC Lahore, the National Incubation Center at LUMS, took us into its sixth cohort. I pitched at its investor summit in April 2021, and they <a href="https://lce.lums.edu.pk/cohort-6/" ${ext}>graduated us with distinction</a>.</p>
    <ul class="nums"><li><b>10,000+</b> products sold</li><li><b>5,000+</b> students</li><li><b>15+</b> schools</li></ul>
    <p>And it still didn’t make it. During Covid I dropped it for my MBA, so it never grew into the company on my slides.</p>
  </section>

  <section id="mozziki"><h2>Mozziki, the one I sold</h2><p class="when">Founder, November 2017 to August 2021</p>
    <p>Before the AI, there was content. Mozziki was my content writing business: two writers, more than a hundred articles, and a long, patient argument with search engines.</p>
    <ul class="nums"><li><b>100+</b> articles</li><li><b>30,000</b> visitors a month</li><li><b>$200K+</b> in sales from them</li></ul>
    <p>Then an investor bought it, websites and all.</p>
  </section>

  <section id="hello"><h2>Say hi</h2>
    <p>About AI strategy, about games, or because a chess puzzle annoyed you.</p>
    ${links([['Email me', 'mailto:danyal.mubashir1@gmail.com'], ['LinkedIn', 'https://www.linkedin.com/in/danyal-mubashir'], ['YouTube', 'https://www.youtube.com/@simulatedseeds'], ['Discord', 'https://discord.gg/SkzYmR8vNn'], ['GitHub', 'https://github.com/DanyalMubashir']])}
  </section>

  <section id="seeds">${shot('tails', 'Tails: the other side of the coin at night, with a giant television for Simulated Seeds, a giant arcade machine for Xeurik Games, and small seed-shaped agents at work')}<h2>Simulated Seeds</h2>
    <p>My YouTube channel. I build small simulated worlds, fill them with animals, bacteria or AI villagers, change one thing, and film what they do about it. They’re simulations, not predictions, which is a relief once you’ve met the villagers.</p>
    ${links([['Watch the channel', 'https://www.youtube.com/@simulatedseeds']])}
    <div class="games">${videos.map(([id, name, copy]) => `
      <article><a class="pic" href="https://www.youtube.com/watch?v=${id}" ${ext}><img src="assets/seeds-${id}.jpg" alt="" width="720" height="405" loading="lazy"><h3>${name}</h3></a><p>${copy}</p></article>`).join('')}
    </div>
  </section>

  <section id="arcade"><h2>Xeurik Games</h2>
    <p>My game studio, open after hours. Stormrift is up next.</p>
    ${links([['Visit the studio', 'https://xeurik-games.github.io/']])}
    <div class="games">${games.map(([id, name, copy, l]) => `
      <article id="${id}"><img src="assets/${id}.jpg" alt="" loading="lazy"><h3>${name}</h3><p>${copy}</p>${links(l, `<a class="t" href="${X}${id}" ${ext}>More</a>`)}</article>`).join('')}
    </div>
  </section>

  <section id="bench"><h2>The workbench</h2>
    <p>Where the other things get built, mostly in Godot, Unity, three.js, Swift and Kotlin.</p>
    <h3>DroidDeck</h3><p>An open source project that brings the SteamOS experience to Android phones. I fix what breaks on mine: <a href="https://github.com/Droid-Deck/DroidDeck/pull/4162" ${ext}>GPU compositing for Steam’s browser on Mali chips</a>, <a href="https://github.com/Droid-Deck/DroidDeck/pull/4163" ${ext}>sessions that closed while a game was still running</a>, and <a href="https://github.com/Droid-Deck/DroidDeck/pull/4161" ${ext}>a lighter Steam interface when the phone falls back to its processor</a>. All three are merged.</p>
    <h3>Younger me, as a chatbot</h3><p>I trained models on ten years of my own journals so I could talk to myself at 15 and at 20. The 15-year-old plans to conquer the world with charm. The 20-year-old is asking about beaches.</p>
    <h3>This coin</h3><p>three.js, with a small ink renderer I can’t stop fiddling with. No downloaded models. The fifteen agents are scripted, for now. Please don’t tell them.</p>
    ${links([['Look at the code', 'https://github.com/DanyalMubashir/DanyalMubashir.github.io'], ['GitHub', 'https://github.com/DanyalMubashir']])}
  </section>

  <section id="chess"><h2>White to move, mate in two</h2>
    <p>This one is older than both of us. Pick a white piece, then where it goes.</p>
    <div class="puzzle"><div class="board" role="group" aria-label="Chess board"></div><p class="msg" aria-live="polite">Your move.</p></div>
    <p>Also available for football and table tennis.</p>
  </section>
</main>
</body>
</html>
`;
writeFileSync('index.html', html);
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', outfile: 'site.js', metafile: true });
console.log('index.html', (html.length / 1024).toFixed(1) + ' KB, site.js', (Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(0) + ' KB');
