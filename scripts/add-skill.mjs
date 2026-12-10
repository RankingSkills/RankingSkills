#!/usr/bin/env node
// Add or update one skill. Downloads its SKILL.md byte for byte at a pinned
// commit into skills/<slug>.md, saves the text of the license that covers it
// into licenses/, and prints the skills.yml entry to fill in.
//
//   node scripts/add-skill.mjs <owner/repo> <path/to/SKILL.md> [--ref <branch|tag|sha>] [--slug <name>]
//
// It refuses a skill whose folder holds other files (copying SKILL.md alone
// would not give the whole skill) and one that no license covers (we could
// only link to it, not copy it). The license is the nearest license file in
// the skill's folder or a folder above it, else the repo's own.

import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { posix, resolve } from 'node:path';
import { parse } from 'yaml';
import { api, isLicenseFile, licenseFileName, licenseOf, rawFile } from './github.mjs';

const root = resolve(import.meta.dirname, '..');
const categories = parse(await readFile(resolve(root, 'categories.yml'), 'utf8')).map((c) => c.key);
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
};
const refArg = flag('--ref');
const slugArg = flag('--slug');
const [repo, path] = args;
if (!repo || !path || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
  console.error('Usage: node scripts/add-skill.mjs <owner/repo> <path/to/SKILL.md> [--ref <ref>] [--slug <name>]');
  process.exit(2);
}

const info = await api(`/repos/${repo}`);
const commit = await api(`/repos/${repo}/commits/${encodeURIComponent(refArg ?? info.default_branch)}`);
const sha = commit.sha;
const committed = commit.commit.committer.date.slice(0, 10);

const dir = posix.dirname(path);
if (dir !== '.') {
  const listing = await api(`/repos/${repo}/contents/${dir}?ref=${sha}`);
  const others = listing.filter((f) => f.name !== posix.basename(path) && !isLicenseFile(f)).map((f) => f.name);
  if (others.length) {
    console.error(`Not self-contained: ${dir}/ also holds ${others.join(', ')}. Copying ${posix.basename(path)} alone would not give the whole skill.`);
    process.exit(1);
  }
}

const license = await licenseOf(repo, sha, path);
if (!license) {
  console.error(`No license covers ${path} in ${repo} at ${sha.slice(0, 7)}: we can link to it, not copy it.`);
  process.exit(1);
}
if (!license.spdx) {
  console.error(`Can't tell which license ${license.path} is. Read it, and add the skill only if it allows copying.`);
  process.exit(1);
}

const bytes = await rawFile(repo, sha, path);
try {
  new TextDecoder('utf-8', { fatal: true }).decode(bytes);
} catch {
  console.error(`${path} is not valid UTF-8.`);
  process.exit(1);
}
const text = bytes.toString('utf8');
const fmName = text.match(/^---\r?\n[\s\S]*?^name:\s*["']?([^"'\r\n]+?)["']?\s*$/m)?.[1];
const slug = slugArg ?? fmName ?? posix.basename(dir);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error(`"${slug}" is not a usable slug; pass --slug.`);
  process.exit(1);
}

const licenseBytes = await rawFile(repo, sha, license.path);
const licenseFile = licenseFileName(repo, license.dir);
await mkdir(resolve(root, 'skills'), { recursive: true });
await mkdir(resolve(root, 'licenses'), { recursive: true });

const target = resolve(root, 'skills', `${slug}.md`);
const before = existsSync(target) ? await readFile(target) : null;
await writeFile(target, bytes);
await writeFile(resolve(root, 'licenses', licenseFile), licenseBytes);

const holder = licenseBytes.toString('utf8').match(/^\s*Copyright\s+(?:\(c\)|©)?\s*(?:\d{4}(?:\s*[-–]\s*(?:\d{4}|present))?,?\s*)?(.+?)\s*$/im)?.[1] ?? '';
const lines = (text.match(/\n/g) ?? []).length;
console.log(`${before ? (before.equals(bytes) ? 'Unchanged' : 'Updated') : 'Added'} skills/${slug}.md (${lines} lines) from ${repo}@${sha.slice(0, 7)}, ${committed}; license ${license.spdx} (${license.path}) in licenses/${licenseFile}`);
console.log(`
- slug: ${slug}
  summary: TODO one plain sentence on what it does
  covers: [TODO]  # one or more of: ${categories.join(', ')}
  source:
    repo: ${repo}
    path: ${path}
    commit: ${sha}
    committed: ${committed}
  license: ${license.spdx}
  license_file: ${licenseFile}
  author: ${holder || 'TODO'}
  added: ${new Date().toLocaleDateString('en-CA')}`);
