import { readFile, stat, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const root = path.resolve('out');
const html = await readFile(path.join(root, 'index.html'), 'utf8');
assert.match(html, /<html lang="en"/);
assert.doesNotMatch(html, /class="language-toggle"/);
assert.match(html, /formsubmit.co\/amir.shamani@gmail.com/);
assert.match(html, /name="message"/);
assert.match(html, /line-arrow/);
assert.match(html, /Amir Shamani\. All rights reserved\./);
assert.doesNotMatch(html, /may not be reproduced/);
assert.match(html, /href="\/favicon\.svg/);
await stat(path.join(root, 'Amir-Shamani-CV-Web.webp'));
assert.match(await readFile('app/cv-viewer.tsx', 'utf8'), /Amir-Shamani-CV-Web\.webp/);
assert.doesNotMatch(await readFile('app/page.tsx', 'utf8'), /Amir-Shamani-CV\.pdf/);
const youtubeGallery = await readFile('app/youtube-gallery.tsx', 'utf8');
for (const video of ['UcIaaAsZbNQ','kBtZKAc581c','PYp8ftdC-Lw','Hq1kjCIE1tE','cnT-m4wspdY','62fUfbJKM_A','3052bnP1KhQ','TYdYxblhzgE','NsTqQDEzM1c','Up19Bxxa5_8']) {
  assert.ok(youtubeGallery.includes(video), `Missing YouTube video: ${video}`);
}
assert.match(youtubeGallery, /slice\(0, 4\)/);
assert.match(youtubeGallery, /Show More/);
assert.doesNotMatch(youtubeGallery, /className="video-card"[^>]*data-reveal/);
for (const title of ['Panto', 'Recip', 'Tensi']) assert.ok(html.includes(`Open project: ${title}`));
let checked = 0;
for (const match of html.matchAll(/(?:src|href)="(\/[^"?#]*)/g)) {
  const url = match[1];
  if (url === '/') continue;
  const file = path.join(root, decodeURIComponent(url));
  assert.ok((await stat(file)).isFile(), `Missing asset: ${url}`);
  checked++;
}
const gallery = await readFile('app/project-gallery.tsx', 'utf8');
for (const match of gallery.matchAll(/pages: \[([\d,]+)\]/g)) {
  for (const page of match[1].split(',')) await stat(path.join(root, `projects/source/page-${page}.jpg`));
}
for (const file of await readdir('public/projects')) {
  if (file.endsWith('.webp') && !file.endsWith('-outline.webp')) {
    await stat(path.join(root, 'projects', file.replace('.webp', '-outline.webp')));
  }
}
assert.equal(await readFile('public/images/homepage-interactive-system-wide-connected-clean.png').then(b=>b.length), await readFile('out/images/homepage-interactive-system-wide-connected-clean.png').then(b=>b.length));
const thankYou = await readFile(path.join(root, 'thank-you/index.html'), 'utf8');
assert.match(thankYou, /<meta name="robots" content="noindex, nofollow"/);
assert.match(thankYou, /<link rel="canonical" href="https:\/\/www\.amirshamani\.com\/thank-you\/"/);
assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/);
assert.match(html, /<link rel="canonical" href="https:\/\/www\.amirshamani\.com\/"/);
assert.doesNotMatch(await readFile(path.join(root, 'sitemap.xml'), 'utf8'), /thank-you/);
assert.match(await readFile(path.join(root, 'robots.txt'), 'utf8'), /Allow: \//);
const preloads = [...html.matchAll(/<link\b[^>]*>/g)].filter(([tag]) => tag.includes('rel="preload"') && tag.includes('as="image"'));
assert.ok(preloads.every(([tag]) => !tag.includes('homepage-interactive-system-wide-connected-clean.webp')), 'Do not preload the fallback alongside the AVIF hero');
for (const width of [768, 1672]) {
  const hero = `/images/homepage-system-${width}.avif`;
  assert.ok(html.includes(`srcSet="${hero}"`));
  await stat(path.join(root, hero));
}
for (const [, id] of youtubeGallery.matchAll(/id: "([\w-]{11})"/g)) await stat(path.join(root, 'videos', id + '.webp'));
assert.doesNotMatch(html, /src="https:\/\/i\.ytimg\.com/);
const inlineStyles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)];
assert.ok(inlineStyles.some(([, css]) => css.includes('.system-hero')), 'Inline the homepage styles for first paint');
assert.doesNotMatch(html, /<link\b[^>]*rel="stylesheet"/);
// Keep both image layers in the static page and check preview controls.
const covers = [...html.matchAll(/<button\b[^>]*\bdata-cover="(\/projects\/[\w-]+\.webp)"/g)];
assert.ok(covers.length > 0, 'Expected gallery covers in the initial document');
assert.equal((html.match(/class="photo-layer"/g) ?? []).length, covers.length);
const switches = [...html.matchAll(/<input\b[^>]*\bid="(preview-[\d.]+)"/g)].map(m => m[1]);
assert.equal(new Set(switches).size, covers.length, 'One unique preview switch per project');
for (const id of switches) {
  assert.ok(html.includes(`class="preview-toggle" for="${id}"`), 'Missing desktop preview label: ' + id);
}
assert.doesNotMatch(html, /class="gallery-tap"/);
assert.match(gallery, /addEventListener\("touchmove", move/);
assert.equal((html.match(/class="view-project"/g) ?? []).length, covers.length);
const previews = await readFile('app/gallery-previews.css', 'utf8');
for (const [, cover] of covers) {
  assert.ok(html.includes('src="' + cover + '"'), 'Missing photo layer for ' + cover);
  assert.ok(previews.includes('data-cover="' + cover + '"'), 'Missing inline previews for ' + cover);
}
assert.ok(inlineStyles.some(([, css]) => css.includes('--drawing:') && css.includes('--photo:')),
  'Inline both gallery fallbacks for slow connections');
console.log(`Static export verified: ${checked} page asset references, original project plates, outline pairs, English interface and contact form.`);
