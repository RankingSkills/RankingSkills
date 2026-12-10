// Rewrites the skills table in README.md from skills.yml, after checking that
// every skill is filed under categories that categories.yml defines.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse } from 'yaml';

const root = resolve(import.meta.dirname, '..');
const site = 'https://rankingskills.com';
const entries = parse(await readFile(resolve(root, 'skills.yml'), 'utf8'));
const categories = new Set(parse(await readFile(resolve(root, 'categories.yml'), 'utf8')).map((c) => c.key));
for (const e of entries) {
  const unknown = (e.covers ?? []).filter((key) => !categories.has(key));
  if (!e.covers?.length || unknown.length) {
    console.error(`${e.slug}: covers must name categories from categories.yml${unknown.length ? `; unknown: ${unknown.join(', ')}` : ''}`);
    process.exit(1);
  }
}
const cell = (text) => String(text).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

const table = [
  '| Skill | What it does | From | License |',
  '| --- | --- | --- | --- |',
  ...entries.map(
    (e) =>
      `| [${e.slug}](${site}/skills/${e.slug}/) | ${cell(e.summary)} | [${e.source.repo}](https://github.com/${e.source.repo}/blob/${e.source.commit}/${e.source.path}) | ${e.license} |`,
  ),
].join('\n');

const path = resolve(root, 'README.md');
const readme = await readFile(path, 'utf8');
const start = '<!-- skills:start -->';
const end = '<!-- skills:end -->';
const a = readme.indexOf(start);
const b = readme.indexOf(end);
if (a < 0 || b < a) throw new Error(`README.md needs ${start} and ${end}`);
const next = `${readme.slice(0, a + start.length)}\n${table}\n${readme.slice(b)}`;
if (next !== readme) await writeFile(path, next);
console.log(`${next === readme ? 'Unchanged' : 'Updated'} README.md: ${entries.length} skills`);
