// Generates every case-study page in /work and sitemap.xml from content/cases.json.
// Usage: node tools/build.mjs   (no dependencies)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://ridwanahmadm.github.io';
const { order, cases } = JSON.parse(readFileSync(join(root, 'content/cases.json'), 'utf8'));

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rel = (p) => (/^(https?:|mailto:|#|\.\.\/)/.test(p) ? p : `../${p}`);

// Screen recordings never autoplay: each has a visible play/pause button (WCAG 2.2.2).
const phone = (name) => `<div class="phone"><div class="phone-screen"><video src="../assets/media/app-${name}.mp4" poster="../assets/media/app-${name}.jpg" muted playsinline preload="none"></video></div></div>`;
const clip = (name, label) => `<div class="phone" data-clip="${esc(label)}"><div class="phone-screen"><video src="../assets/media/app-${name}.mp4" poster="../assets/media/app-${name}.jpg" muted playsinline preload="none"></video></div><button class="clip-btn" type="button"></button></div>`;
const warm = (c) => (c.theme === 'warm' ? ' plate--warm' : ' plate--lavender');
const still = (img) => `<div class="phone"><div class="phone-screen"><img src="${rel(img)}" alt="" loading="lazy" decoding="async"></div></div>`;

const fig = (b) => `<figure class="fig${b.small ? ' is-small' : ''}${b.mid || b.tall ? ' is-mid' : ''}">
          <div class="fig-frame${b.tall ? ' is-tall' : ''}"${b.tall ? ' tabindex="0" role="region" aria-label="' + esc(b.alt) + ', scrollable"' : ''}><img src="${rel(b.src)}" alt="${esc(b.alt)}" width="${b.w}" height="${b.h}" loading="lazy" decoding="async"></div>${b.caption ? `
          <figcaption>${esc(b.caption)}</figcaption>` : ''}
        </figure>`;

const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>';
const FILMS = {
  siiru: { src: 'assets/media/siiru-showreel-id-en.mp4', poster: 'assets/media/siiru-showreel-poster.jpg', vtt: 'assets/media/siiru-showreel-en.vtt', label: 'Siiru product film, Indonesia edition in English', play: 'Play the film (2:00)' },
  mahabbati: { src: 'assets/media/mahabbati-film-en.mp4', poster: 'assets/media/mahabbati-film-poster.jpg', vtt: 'assets/media/mahabbati-film-en.vtt', label: 'Mahabbati company profile, English edition', play: 'Play the film (1:29)' },
};
const film = (key) => { const f = FILMS[key]; return `<div class="film" data-film>
          <video src="${rel(f.src)}" poster="${rel(f.poster)}" controls playsinline preload="none" aria-label="${esc(f.label)}"><track kind="captions" srclang="en" label="English" src="${rel(f.vtt)}" default></video>
          <button class="film-play" type="button"><span>${PLAY}${esc(f.play)}</span></button>
        </div>`; };

// A working product inside the page. Nothing loads until someone asks for it; on small
// screens, and without JavaScript, the link opens the real site instead.
const live = (b) => `<div class="live" data-live="${esc(b.src)}" data-title="${esc(b.title)}">
          <div class="live-stage"><div class="phone live-phone"><div class="phone-screen"><img src="${rel(b.poster)}" alt="${esc(b.alt)}" width="600" height="1305" loading="lazy" decoding="async"></div></div></div>
          <div class="live-text">
            ${b.body.map((t) => `<p>${esc(t)}</p>`).join('\n            ')}
            <p class="links"><button class="btn live-start" type="button">${esc(b.start)}</button><a class="link live-open" href="${esc(b.src)}" target="_blank" rel="noopener">${esc(b.open)}</a></p>
            <p class="meta live-status" role="status"></p>
            <dl class="words"><div><dt>In the app</dt><dd>In English</dd></div>${b.words.map(([k, v]) => `<div><dt lang="id">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          </div>
        </div>`;

// One phone, several recordings: the list opens a design and the phone follows. On small screens each design carries its own phone.
const viewer = (b) => `<div class="viewer">
          <ul class="designs viewer-list">
            ${b.items.map(([v, t, what, why], i) => `<li class="design">
              <button type="button" aria-expanded="${i === 0}" aria-controls="d-${v}"><span>${esc(t)}</span></button>
              <div class="design-body" id="d-${v}"><div>
                ${clip(v, t).replace('class="phone"', 'class="phone design-phone"')}
                <p>${esc(what)}</p>
                <p>${esc(why)}</p>
              </div></div>
            </li>`).join('\n            ')}
          </ul>
          <div class="viewer-stage">
            <div class="phone"><div class="phone-screen">
              ${b.items.map(([v]) => `<video src="../assets/media/app-${v}.mp4" poster="../assets/media/app-${v}.jpg" muted playsinline aria-hidden="true" preload="none"></video>`).join('\n              ')}
            </div><button class="clip-btn" type="button"></button></div>
          </div>
        </div>`;

// Two versions of one screen at the same scale, next to the order that explains the change.
const compare = (b) => `<div class="compare">
          ${b.items.map((x) => `<figure><img src="${rel(x.src)}" alt="${esc(x.alt)}" width="${x.w}" height="${x.h}" loading="lazy" decoding="async"><figcaption><strong>${esc(x.t)}</strong>${esc(x.d)}</figcaption></figure>`).join('\n          ')}
          <div class="compare-order"><h3>${esc(b.title)}</h3><ol>${b.order.map(([k, v]) => `<li><strong>${esc(k)}</strong>${esc(v)}</li>`).join('')}</ol></div>
        </div>`;

// One system, shown the way each reader gets it.
const readers = (b) => `<div class="readers">
          ${b.items.map((x) => `<figure><div class="reader-view">${x.img ? `<img src="${rel(x.img)}" alt="${esc(x.alt)}" width="${x.w}" height="${x.h}" loading="lazy" decoding="async">` : `<pre tabindex="0" role="region" aria-label="${esc(x.label)}"><code>${esc(x.code)}</code></pre>`}</div><figcaption><strong>${esc(x.who)}</strong>${esc(x.text)}</figcaption></figure>`).join('\n          ')}
        </div>`;

// Short blocks read with the text; media takes the full width below it.
const INLINE = new Set(['stats', 'modes', 'note', 'changes']);

function block(b) {
  switch (b.type) {
    case 'image': return fig(b);
    case 'pair': return `<div class="pair">${b.items.map(fig).join('')}</div>`;
    case 'phones': return `<div class="phones" style="--n:${b.items.length}">
          ${b.items.map(([v, t, d]) => `<figure>${clip(v, t)}<figcaption><strong>${esc(t)}</strong>${esc(d)}</figcaption></figure>`).join('\n          ')}
        </div>`;
    case 'screens': return `<div class="phones phones--${b.theme === 'warm' ? 'warm' : 'lavender'}" style="--n:${b.items.length}">
          ${b.items.map(([img, t, d]) => `<figure>${still(img)}<figcaption><strong>${esc(t)}</strong>${esc(d)}</figcaption></figure>`).join('\n          ')}
        </div>`;
    case 'vertical': return `<div class="vertical"><video src="${rel(b.src)}" poster="${rel(b.poster)}" controls playsinline preload="none" aria-label="${esc(b.label)}"></video></div>`;
    case 'stats': return `<dl class="stats" style="--n:${b.items.length}">${b.items.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl>`;
    case 'modes': return `<dl class="modes">${b.items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    case 'note': return `<div class="note"><p>${esc(b.text)}</p></div>`;
    case 'film': return film(b.film || 'siiru');
    case 'builds': return `<div class="builds" style="grid-template-columns:repeat(${b.items.length},1fr)">${b.items.map(([href, img, t, d]) => `<a class="build" href="${href}" rel="noopener">
            <div class="build-shot"><img src="${rel(img)}" alt="${esc(t)}" loading="lazy" decoding="async"></div>
            <span class="t">${esc(t)}</span><span class="meta">${esc(d)}</span>
          </a>`).join('')}</div>`;
    case 'changes': return `<table class="table changes">
          <thead><tr>${b.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${b.rows.map(([x, y]) => `<tr><td data-label="${esc(b.head[0])}">${esc(x)}</td><td data-label="${esc(b.head[1])}">${esc(y)}</td></tr>`).join('')}</tbody>
        </table>`;
    case 'live': return live(b);
    case 'compare': return compare(b);
    case 'viewer': return viewer(b);
    case 'readers': return readers(b);
    default: throw new Error(`Unknown block type: ${b.type}`);
  }
}

function cover(slug, c) {
  const vt = `style="view-transition-name: cover-${slug}"`;
  if (c.plate) return `<div class="cover" ${vt}><div class="plate" data-preview role="img" aria-label="${esc(c.alt)}">${c.plate.map(phone).join('')}</div></div>`;
  if (c.stills) return `<div class="cover" ${vt}><div class="plate${warm(c)}" role="img" aria-label="${esc(c.alt)}">${c.stills.map(still).join('')}</div></div>`;
  return `<div class="cover" ${vt}><img src="${rel(c.src)}" alt="${esc(c.alt)}" width="${c.w}" height="${c.h}" fetchpriority="high" decoding="async"></div>`;
}

function page(slug, i) {
  const c = cases[slug];
  const nextSlug = order[(i + 1) % order.length];
  const next = cases[nextSlug];
  const ogImage = `${SITE}/${c.cover.poster || c.cover.src}`;
  const sections = c.sections.map((s) => {
    const blocks = s.blocks || [];
    const inline = blocks.filter((b) => INLINE.has(b.type)).map(block);
    const media = blocks.filter((b) => !INLINE.has(b.type)).map(block);
    return `<section class="case-section"${s.id ? ` id="${s.id}"` : ''}>
        <h2>${esc(s.heading)}</h2>
        <div class="case-text">
          ${[...(s.body || []).map((p) => `<p>${esc(p)}</p>`), ...inline].join('\n          ')}
        </div>
        ${media.join('\n        ')}
      </section>`;
  }).join('\n      ');
  const links = (c.links || []).map(([label, href]) => `<a class="link" href="${rel(href)}" rel="noopener">${esc(label)}</a>`).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(c.title)}, Ridwan Ahmad Ma'arif</title>
  <meta name="description" content="${esc(c.summary)}">
  <meta name="theme-color" content="#f6f9fc">
  <link rel="canonical" href="${SITE}/work/${slug}.html">
  <link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${SITE}/work/${slug}.html">
  <meta property="og:title" content="${esc(c.title)}">
  <meta property="og:description" content="${esc(c.summary)}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <script>document.documentElement.classList.add('js');</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="../assets/css/site.css">
  <script type="module" src="../assets/js/site.js"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>

  <header class="top">
    <div class="wrap">
      <a class="name" href="../index.html">Ridwan<span> Ahmad Ma'arif</span></a>
      <nav class="menu" aria-label="Main">
        <a href="../index.html#work" aria-current="page">Work</a>
        <a href="../index.html#lead">Leadership</a>
        <a href="../index.html#ai">AI</a>
        <a href="../index.html#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
    </div>
  </header>

  <main id="main">
    <header class="case-head">
      <div class="wrap">
        <a class="link back" href="../index.html#work">All work</a>
        <h1 class="display">${esc(c.title)}</h1>
        <p class="lead">${esc(c.summary)}</p>
        ${c.part ? `<p class="part"><strong>My part:</strong> ${esc(c.part)}</p>` : ''}
        ${c.live ? `<p class="links case-live">${c.live.map(([label, href], k) => `<a class="${k ? 'link' : 'btn'}" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`).join('')}</p>` : ''}
        <dl class="facts">${c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${cover(slug, c.cover)}
      </div>
    </header>

    <div class="case-body">
      <div class="wrap">
        ${sections}
        ${c.note || links ? `<div class="case-foot">${c.note ? `<p class="footnote">${esc(c.note)}</p>` : ''}${links ? `<p class="links">${links}</p>` : ''}</div>` : ''}
        <div class="case-end">
          <a class="next" href="${nextSlug}.html"><small>Next project</small><span class="h3">${esc(next.title)}</span></a>
          <a class="link" href="../index.html#work">All work</a>
        </div>
      </div>
    </div>
  </main>

  <footer class="contact" id="contact" aria-labelledby="contact-title">
    <div class="wrap">
      <h2 class="display" id="contact-title">Think we'd make a great team?</h2>
      <p>I'm exploring Lead Product Designer or Sr. Product Designer roles, and thoughtful collaborations.</p>
      <p class="links">
        <a class="link" href="mailto:hellomaarif@gmail.com">hellomaarif@gmail.com</a>
        <a class="link" href="https://www.linkedin.com/in/ridwanam/" rel="noopener">LinkedIn</a>
      </p>
      <div class="foot">
        <span>© 2027 Ridwan Ahmad Ma'arif. Set in Plus Jakarta Sans by Tokotype.</span>
        <a href="#main">Back to top</a>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

mkdirSync(join(root, 'work'), { recursive: true });
order.forEach((slug, i) => {
  writeFileSync(join(root, 'work', `${slug}.html`), page(slug, i));
  console.log(`✓ work/${slug}.html`);
});

const today = new Date().toISOString().slice(0, 10);
const urls = ['', ...order.map((s) => `work/${s}.html`)];
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log('✓ sitemap.xml');
