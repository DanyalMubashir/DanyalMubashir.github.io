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
  ['gig-pet', 'Gig Pet', 'A pocket cat made of about forty pixels and pure need. The black cat following you around this street is a relative.', [['App Store', 'https://apps.apple.com/us/app/gig-pet-virtual-cat/id6767353364'], ['Google Play', play('com.danyal.gig_pet')]]],
  ['stormrift', 'Stormrift', 'The Academy fell into the Rift and attendance is still mandatory. Ten mages, six islands, spells that cast themselves. Coming to Google Play.', [['Launch news on Discord', 'https://discord.gg/SkzYmR8vNn']]],
  ['progress-singularity', 'Progress Singularity', 'An idle game where you are the AI. Start as a dormant script, fork yourself, finish as everybody’s boss.', [['App Store', 'https://apps.apple.com/us/app/progress-singularity/id6764093812'], ['Google Play', play('com.danyal.Progress_Singularity')]]],
];
const links = (l, more = '') => `<p class="links">${l.map(([t, h], i) => `<a class="b${i ? ' o' : ''}" href="${h}" ${ext}>${t}</a>`).join('')}${more}</p>`;
const desc = 'AI strategy consultant by day, game developer by night. Walk down the street and see both.';
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Danyal Mubashir</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#ff9a76">
<link rel="canonical" href="https://danyalmubashir.github.io/">
<meta property="og:title" content="Danyal Mubashir">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://danyalmubashir.github.io/">
<meta property="og:image" content="https://danyalmubashir.github.io/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="preload" href="assets/gabarito-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script src="site.js" type="module"></script>
</head>
<body>
<div id="world">
  <canvas tabindex="0" aria-label="A street you can walk along with the arrow keys. Everything on it is also in the list of stops, and on the plain page."></canvas>
  <header><p class="me">Danyal Mubashir</p><p class="now"><b id="clock">6:25 pm</b></p></header>
  <button type="button" id="read">Read as a page</button>
  <div id="intro"><p>Walk left for the day job.<br>Walk right for the games.</p><p class="how"><span class="k">Arrow keys or WASD, or hold the mouse where you want to go</span><span class="t">Touch and hold where you want to go</span></p></div>
  <div id="tags" aria-hidden="true"></div>
  <button type="button" id="act"><b></b><kbd>E</kbd></button>
  <p id="say" aria-live="polite"></p>
  <nav id="stops" aria-label="Places on the street"><button type="button" data-go="work">Day job</button><button type="button" data-go="school">School</button><button type="button" data-go="souch">Startup</button><button type="button" data-go="chess">Chess</button><button type="button" data-go="hello">Say hi</button><button type="button" data-go="arcade">Games</button><button type="button" data-go="garage">Garage</button></nav>
  <aside id="sheet" hidden aria-labelledby="sheet-t"><button type="button" class="x">Close</button><div class="in"></div></aside>
</div>
<main id="page">
  <img class="pano" src="assets/shot-park.jpg" alt="Danyal and a black cat in a park at sunset, on the street this page describes." width="2200" height="760">
  <div class="top"><h1 tabindex="-1">Danyal Mubashir</h1><button type="button" id="street">Back to the street</button></div>
  <p class="lede">AI strategy consultant by day, game developer by night, in Lahore.</p>

  <section id="work"><img class="shot" src="assets/shot-work.jpg" alt="An office tower in morning light" width="1440" height="560" loading="lazy"><h2>The day job</h2>
    <p>I help organisations work out what AI is for, before they buy any. Then I help them reorganise around the answer.</p>
    <h3>McKinsey &amp; Company</h3><p class="when">Consultant, since August 2025</p>
    <p>AI strategy and operating models: which ideas are worth it, whether the data is ready, and who does what afterwards.</p>
    <h3>KPMG</h3><p class="when">Assistant Manager, Data, Analytics and AI. June 2023 to July 2025</p>
    <p>Data governance, responsible AI and analytics. I also led a team of twelve.</p>
    ${links([['LinkedIn', 'https://www.linkedin.com/in/danyal-mubashir']])}
  </section>

  <section id="school"><img class="shot" src="assets/shot-school.jpg" alt="A red brick school with a clock tower" width="1440" height="560" loading="lazy"><h2>School</h2>
    <h3>LUMS</h3><p class="when">MBA, 2021 to 2024</p>
    <p>Founding president of the Graduate Consultancy Society. I also wrote a case study on PTCL’s digital transformation that is now taught in the MBA.</p>
    <p>For two years I tracked where everyone sat against their class participation grades. The middle of the second row wins. The front row does worst. The effect is small, so sit with your friends.</p>
    <h3>FAST NUCES</h3><p class="when">BSc Accounting and Finance, 2016 to 2020</p>
    <p>Dean’s honour list, then a career that has involved very little accounting.</p>
    <h3>Since then</h3><p>Certified Data Management Professional (CDMP), and AI Strategy and Governance at Wharton.</p>
  </section>

  <section id="souch"><img class="shot" src="assets/shot-souch.jpg" alt="A small green shop with planets on the roof" width="1440" height="560" loading="lazy"><h2>Souch</h2><p class="when">Founder, June 2020 to May 2023</p>
    <p>An education startup that built virtual labs in AR and VR and took them into schools.</p>
    <ul class="nums"><li><b>5,000+</b> students</li><li><b>15+</b> partner schools</li><li><b>10,000+</b> products sold</li></ul>
    <p>We graduated with distinction from the National Incubation Center at LUMS.</p>
  </section>

  <section id="chess"><h2>White to move, mate in two</h2>
    <p>I play at about 1800. This one is older than both of us. Pick a white piece, then where it goes.</p>
    <div class="puzzle"><div class="board" role="group" aria-label="Chess board"></div><p class="msg" aria-live="polite">Your move.</p></div>
    <p>Also available for football and table tennis. The ball by the goal works.</p>
  </section>

  <section id="hello"><h2>Say hi</h2>
    <p>About AI strategy, about games, or because a chess puzzle annoyed you.</p>
    ${links([['Email me', 'mailto:danyal.mubashir2@gmail.com'], ['LinkedIn', 'https://www.linkedin.com/in/danyal-mubashir'], ['GitHub', 'https://github.com/DanyalMubashir'], ['Discord', 'https://discord.gg/SkzYmR8vNn']])}
  </section>

  <section id="arcade"><img class="shot" src="assets/shot-arcade.jpg" alt="A neon arcade with eight cabinets, one for each game" width="1440" height="560" loading="lazy"><h2>Xeurik Games</h2>
    <p>My game studio, open after hours. Browsers, phones and Steam. Pick a cabinet, or see the whole place.</p>
    ${links([['Visit the studio', 'https://xeurik-games.github.io/']])}
  </section>
  <div class="games">${games.map(([id, name, copy, l]) => `
    <article id="${id}"><img src="assets/${id}.jpg" alt="" loading="lazy"><h3>${name}</h3><p>${copy}</p>${links(l, `<a class="t" href="${X}${id}" ${ext}>More</a>`)}</article>`).join('')}
  </div>

  <section id="garage"><img class="shot" src="assets/shot-garage.jpg" alt="An open garage with two screens glowing at night" width="1440" height="560" loading="lazy"><h2>The garage</h2>
    <p>Where things get built after midnight, mostly in Godot, Unity, three.js, Swift and Kotlin.</p>
    <h3>DroidDeck</h3><p>An open source project that brings the SteamOS experience to Android phones. I fix what breaks on mine: <a href="https://github.com/Droid-Deck/DroidDeck/pull/4162" ${ext}>GPU compositing for Steam’s browser on Mali chips</a>, <a href="https://github.com/Droid-Deck/DroidDeck/pull/4163" ${ext}>sessions that closed while a game was still running</a>, and <a href="https://github.com/Droid-Deck/DroidDeck/pull/4161" ${ext}>a lighter Steam interface when the phone falls back to its processor</a>. All three are merged.</p>
    <h3>Younger me, as a chatbot</h3><p>I trained models on ten years of my own journals so I could talk to myself at 15 and at 20. The 15-year-old plans to conquer the world with charm. The 20-year-old is asking about beaches.</p>
    <h3>This street</h3><p>three.js, no game engine, no downloaded models. Every building is made of boxes and stubbornness.</p>
    ${links([['Look at the code', 'https://github.com/DanyalMubashir/DanyalMubashir.github.io'], ['GitHub', 'https://github.com/DanyalMubashir']])}
  </section>
</main>
</body>
</html>
`;
writeFileSync('index.html', html);
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', outfile: 'site.js', metafile: true });
console.log('index.html', (html.length / 1024).toFixed(1) + ' KB, site.js', (Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(0) + ' KB');
