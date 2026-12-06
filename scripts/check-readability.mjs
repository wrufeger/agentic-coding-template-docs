#!/usr/bin/env node
// Warns about long paragraphs and list items in the hand-written pages. No dependencies (fs/path only).
//
//   node scripts/check-readability.mjs [--limit <n>] [--strict] [file...]
//
// Without files it checks every .md/.mdx under src/content/docs/ (English and de/) except the generated
// folders reference/ and packages/ (also under de/). A finding is a paragraph (consecutive non-empty lines) or a
// single list item (with its continuation lines) of more than <n> words (default 60); a word is a
// whitespace-separated token. Left out: frontmatter, fenced code, tables, headings, HTML comments,
// import/export lines, lines that are only a JSX/HTML tag. Asides (:::) and component children are counted.
//
// Output: <path relative to the repo>:<line>: <n> words (paragraph|list item), then a summary line.
// Exit 0; with --strict exit 1 on a finding; exit 2 on a bad argument or a missing file.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(root, 'src', 'content', 'docs');
const generated = ['reference', 'packages'].flatMap((d) => [path.join(docsDir, d), path.join(docsDir, 'de', d)]);

function fail(msg) {
  console.error(`check-readability: ${msg}`);
  process.exit(2);
}
const relRoot = (p) => path.relative(root, p).split(path.sep).join('/');
function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const p = path.join(dir, e.name);
    if (generated.includes(p)) continue;
    if (e.isDirectory()) out.push(...walk(p));
    else if (/\.(md|mdx)$/.test(e.name)) out.push(p);
  }
  return out;
}

let limit = 60;
let strict = false;
const files = [];
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--strict') strict = true;
  else if (a === '--limit') {
    const v = args[++i];
    if (v === undefined || !/^\d+$/.test(v)) fail(`--limit needs a whole number, got ${v === undefined ? 'nothing' : `"${v}"`}`);
    limit = Number(v);
  } else if (a.startsWith('--')) fail(`unknown option ${a}`);
  else files.push(path.resolve(a));
}
for (const f of files) if (!fs.existsSync(f) || !fs.statSync(f).isFile()) fail(`no such file ${f}`);
const targets = files.length ? files : walk(docsDir);

const wordCount = (s) => s.split(/\s+/).filter(Boolean).length;

// Returns [{ line, words, kind }] for every block over the limit.
function check(text) {
  const lines = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  const found = [];
  let cur = null; // { line, kind, words }
  const flush = () => {
    if (cur && cur.words > limit) found.push(cur);
    cur = null;
  };
  let i = 0;
  if (lines[0] === '---') {
    i = 1;
    while (i < lines.length && lines[i] !== '---') i++;
    i++;
  }
  let fence = null; // opening fence string
  let comment = false;
  let tag = false; // inside a multi-line tag
  for (; i < lines.length; i++) {
    const raw = lines[i];
    const t = raw.trim();
    if (fence) {
      if (t.startsWith(fence)) fence = null;
      continue;
    }
    if (comment) {
      if (t.includes('-->')) comment = false;
      continue;
    }
    if (tag) {
      if (t.endsWith('>')) tag = false;
      continue;
    }
    const fm = /^(`{3,}|~{3,})/.exec(t);
    if (fm) {
      flush();
      fence = fm[1];
      continue;
    }
    if (t.startsWith('<!--')) {
      flush();
      if (!t.includes('-->')) comment = true;
      continue;
    }
    if (t === '') {
      flush();
      continue;
    }
    if (/^#{1,6}\s/.test(t) || t.startsWith('|') || /^(import|export)\s/.test(t) || /^:::/.test(t)) {
      flush();
      continue;
    }
    if (/^<\/?[A-Za-z][^>]*>$/.test(t)) {
      flush();
      continue;
    }
    if (/^<\/?[A-Za-z][^>]*$/.test(t)) {
      flush();
      tag = true;
      continue;
    }
    const li = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/.exec(raw);
    if (li) {
      flush();
      cur = { line: i + 1, kind: 'list item', words: wordCount(li[1]) };
    } else if (cur) cur.words += wordCount(t);
    else cur = { line: i + 1, kind: 'paragraph', words: wordCount(t) };
  }
  flush();
  return found;
}

let total = 0;
for (const f of targets) {
  for (const r of check(fs.readFileSync(f, 'utf8'))) {
    console.log(`${relRoot(f)}:${r.line}: ${r.words} words (${r.kind})`);
    total++;
  }
}
console.log(`check-readability: ${total} finding(s) in ${targets.length} file(s)`);
process.exit(strict && total ? 1 : 0);
