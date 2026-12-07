#!/usr/bin/env node
// Checks the built site (dist/): every sidebar link with a "#" (English and German) points to an existing page that
// has an element with that id. Run after "npm run build". No dependencies (fs/path only).
//
//   node scripts/check-sidebar-anchors.mjs            check dist/
//   node scripts/check-sidebar-anchors.mjs --dist <dir>   check another build directory
//
// Also checks the rel="prev"/rel="next" links of every reference page (English and German): the target page exists,
// an anchor in them exists too, and none carries a "#" (prev/next go from page to page, never to a heading).
//
// Also checks that every built page of a language is linked in that language's sidebar (a page in no sidebar group
// has no prev/next and is hard to find). Every dist/**/index.html counts, the German fallback pages under dist/de/
// too (they use the German sidebar). Exempt, because they belong in no sidebar group:
//   - the landing pages (dist/index.html, dist/de/index.html): reached through the site title, not the sidebar;
//   - the redirect stubs, exactly the source paths listed under `redirects` in astro.config.mjs (e.g.
//     /start/walkthrough): the target page is the one that needs an entry; any other page with a
//     <meta http-equiv="refresh"> still needs one;
//   - dist/404.html (not an index.html, never enumerated) and the build folders _astro and pagefind (no pages).
//
// Prints one summary line, "check:sidebar: <n> anchors, <p> prev/next links, <m> dead, <k> missing"; exit 1 and the
// dead links and pages without a sidebar entry listed when m or k > 0.
// The sidebar of one page per language is read (the reference index), since the sidebar is the same on every page.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const di = argv.indexOf('--dist');
const dist = di === -1 ? path.join(root, 'dist') : path.resolve(argv[di + 1] ?? '');
const base = '/agentic-coding-template-docs/';
const starts = [
  { lang: 'en', page: path.join('reference', 'index.html') },
  { lang: 'de', page: path.join('de', 'reference', 'index.html') },
];

function fail(msg) {
  console.error(`check:sidebar: ${msg}`);
  process.exit(1);
}
const readCache = new Map();
function ids(file) {
  if (!readCache.has(file)) {
    const set = fs.existsSync(file)
      ? new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((m) => m[1] ?? m[2] ?? m[3]))
      : null;
    readCache.set(file, set);
  }
  return readCache.get(file);
}

function safeDecode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return null; // malformed %-escape: never matches an id, so the link is reported as dead
  }
}

let total = 0;
const dead = [];
for (const { lang, page } of starts) {
  const file = path.join(dist, page);
  if (!fs.existsSync(file)) fail(`${file} not found, run "npm run build" first`);
  const html = fs.readFileSync(file, 'utf8');
  const nav = /<nav class="sidebar[\s\S]*?<\/nav>/.exec(html);
  if (!nav) fail(`no sidebar found in ${file}`);
  for (const m of nav[0].matchAll(/<a\s[^>]*?href="([^"]*#[^"]*)"/g)) {
    const href = m[1].replaceAll('&amp;', '&');
    total++;
    const [urlPath, anchor] = [href.slice(0, href.indexOf('#')), href.slice(href.indexOf('#') + 1)];
    let target = null;
    if (urlPath.startsWith(base)) target = path.join(dist, urlPath.slice(base.length), 'index.html');
    const found = target ? ids(target) : null;
    if (!anchor || !found || !found.has(safeDecode(anchor))) {
      dead.push(`${lang}: ${href} (${!target ? 'outside the base' : !found ? 'page missing' : 'id missing'})`);
    }
  }
}
// prev/next links of every reference page
let pager = 0;
for (const { lang, page } of starts) {
  const dir = path.dirname(path.join(dist, page));
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name, 'index.html');
    if (!fs.existsSync(file) || name === 'de') continue;
    const html = fs.readFileSync(file, 'utf8');
    for (const m of html.matchAll(/<a\s[^>]*>/g)) {
      const rel = /\srel="(prev|next)"/.exec(m[0]);
      const href = /\shref="([^"]*)"/.exec(m[0]);
      if (!rel || !href) continue;
      pager++;
      const link = href[1];
      const at = link.indexOf('#');
      const urlPath = at === -1 ? link : link.slice(0, at);
      const target = urlPath.startsWith(base) ? path.join(dist, urlPath.slice(base.length), 'index.html') : null;
      const found = target ? ids(target) : null;
      const where = `${lang}: ${lang === 'de' ? 'de/' : ''}reference/${name} ${rel[1]} -> ${link}`;
      if (at !== -1) dead.push(`${where} (prev/next must not carry an anchor)`);
      else if (!found && !(target && fs.existsSync(target))) dead.push(`${where} (page missing)`);
    }
  }
}

// pages without a sidebar entry
const missing = [];
const skipDirs = new Set(['_astro', 'pagefind']);
function pages(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (dir === dist && skipDirs.has(e.name)) continue;
      pages(path.join(dir, e.name), out);
    } else if (e.name === 'index.html') out.push(path.join(dir, e.name));
  }
  return out;
}
// the source paths of `redirects` in astro.config.mjs, without leading and trailing "/" ('' if none)
const redirectSources = new Set();
const config = fs.readFileSync(path.join(root, 'astro.config.mjs'), 'utf8');
const redirectBlock = /redirects:\s*\{([\s\S]*?)\}/.exec(config);
if (redirectBlock) {
  for (const m of redirectBlock[1].matchAll(/['"]([^'"]+)['"]\s*:/g)) redirectSources.add(m[1].replace(/^\/+|\/+$/g, ''));
}
const linked = {};
for (const { lang, page } of starts) {
  const html = fs.readFileSync(path.join(dist, page), 'utf8');
  const nav = /<nav class="sidebar[\s\S]*?<\/nav>/.exec(html)[0];
  linked[lang] = new Set(
    [...nav.matchAll(/<a\s[^>]*?href="([^"#]*)/g)].map((m) => m[1].replaceAll('&amp;', '&')),
  );
}
for (const file of pages(dist)) {
  const rel = path.relative(dist, path.dirname(file)).split(path.sep).join('/'); // '' = site root
  const lang = rel === 'de' || rel.startsWith('de/') ? 'de' : 'en';
  if (rel === '' || rel === 'de') continue; // landing pages
  if (redirectSources.has(rel)) continue; // redirect stub from astro.config.mjs
  if (!linked[lang].has(`${base}${rel}/`)) missing.push(`${lang}: ${rel}/ (no entry in the ${lang} sidebar)`);
}
console.log(
  `check:sidebar: ${total} anchors, ${pager} prev/next links, ${dead.length} dead, ${missing.length} missing`,
);
for (const d of dead) console.log(`  dead: ${d}`);
for (const m of missing) console.log(`  missing: ${m}`);
if (dead.length || missing.length) process.exit(1);
