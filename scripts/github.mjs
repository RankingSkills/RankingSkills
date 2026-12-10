// Small GitHub helpers shared by the skill scripts. Set GITHUB_TOKEN for a
// higher API rate limit; public repos work without it.

import { posix } from 'node:path';

const headers = {
  accept: 'application/vnd.github+json',
  'user-agent': 'skill-fetch-script',
  ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

// Skills from one repo share folders, so each answer is fetched once per run.
const answers = new Map();

export function api(path) {
  if (!answers.has(path)) {
    answers.set(
      path,
      fetch(`https://api.github.com${path}`, { headers }).then((res) => {
        if (res.ok) return res.json();
        const err = new Error(`GitHub API ${path} answered ${res.status}`);
        err.status = res.status;
        throw err;
      }),
    );
  }
  return answers.get(path);
}

// The file exactly as committed: bytes, no decoding or line-ending changes.
export async function rawFile(repo, sha, path) {
  const url = `https://raw.githubusercontent.com/${repo}/${sha}/${path.split('/').map(encodeURIComponent).join('/')}`;
  const res = await fetch(url, { headers: { 'user-agent': headers['user-agent'] } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/** LICENSE, LICENSE.md, LICENCE.txt, LICENSE-MIT, COPYING and the like. */
export function isLicenseFile(entry) {
  return entry.type === 'file' && /^(?:licen[cs]e|copying)(?:[.-][\w.-]+)?$/i.test(entry.name);
}

// Which license a nested license file is. GitHub identifies only the license
// at a repo's root, so for the others we match each license's own wording.
function identify(text) {
  const t = text.replace(/\s+/g, ' ');
  if (/Apache License,? Version 2\.0/i.test(t)) return 'Apache-2.0';
  if (/Permission is hereby granted, free of charge, to any person obtaining a copy/i.test(t)) {
    return /The above copyright notice and this permission notice shall be included/i.test(t) ? 'MIT' : null;
  }
  if (/Permission to use, copy, modify, and\/or distribute this software for any purpose/i.test(t)) {
    return /above copyright notice and this permission notice appear in all copies/i.test(t) ? 'ISC' : null;
  }
  if (/Redistribution and use in source and binary forms, with or without modification, are permitted/i.test(t)) {
    return /Neither the name of/i.test(t) ? 'BSD-3-Clause' : 'BSD-2-Clause';
  }
  return null;
}

// The license that covers a file: the nearest license file in its folder or a
// folder above it, as repos that hold many plugins keep one per plugin, else
// the repo's own license. `spdx` is null when a nested license file isn't one
// we can recognise. Returns null when no license covers the file.
export async function licenseOf(repo, sha, filePath) {
  for (let dir = posix.dirname(filePath); dir !== '.'; dir = posix.dirname(dir)) {
    const listing = await api(`/repos/${repo}/contents/${dir}?ref=${sha}`);
    const file = listing.find(isLicenseFile);
    if (file) return { path: file.path, dir, spdx: identify((await rawFile(repo, sha, file.path)).toString('utf8')) };
  }
  try {
    const lic = await api(`/repos/${repo}/license?ref=${sha}`);
    return { path: lic.path, dir: '.', spdx: lic.license?.spdx_id ?? 'NOASSERTION' };
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

/** owner--repo.txt for a repo's own license, owner--repo--path--to--dir.txt for a nested one. */
export function licenseFileName(repo, dir = '.') {
  return [repo.replace('/', '--'), ...(dir === '.' ? [] : dir.split('/'))].join('--') + '.txt';
}
