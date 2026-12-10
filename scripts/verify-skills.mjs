#!/usr/bin/env node
// Check that every skill and license file is still byte for byte what its
// repo holds at the pinned commit. Exits 1 on any difference.
//
//   node scripts/verify-skills.mjs

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import { licenseOf, rawFile } from './github.mjs';

const root = resolve(import.meta.dirname, '..');
const entries = parse(await readFile(resolve(root, 'skills.yml'), 'utf8'));
let failed = 0;

for (const e of entries) {
  const { repo, path, commit } = e.source;
  const problems = [];
  const local = await readFile(resolve(root, 'skills', `${e.slug}.md`));
  const upstream = await rawFile(repo, commit, path);
  if (!local.equals(upstream)) problems.push('skill text differs from the pinned commit');
  const license = await licenseOf(repo, commit, path);
  if (!license) {
    problems.push('no license covers the skill at the pinned commit');
  } else {
    if (license.spdx !== e.license) problems.push(`license is ${license.spdx}, skills.yml says ${e.license}`);
    const localLicense = await readFile(resolve(root, 'licenses', e.license_file));
    if (!localLicense.equals(await rawFile(repo, commit, license.path))) problems.push('license text differs');
  }
  if (problems.length) failed++;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${e.slug} (${repo}@${commit.slice(0, 7)})${problems.length ? `: ${problems.join('; ')}` : ''}`);
}

if (failed) {
  console.error(`\n${failed} of ${entries.length} skills failed.`);
  process.exit(1);
}
console.log(`\nAll ${entries.length} skills match their pinned commits.`);
