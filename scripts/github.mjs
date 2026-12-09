// Small GitHub helpers shared by the skill scripts. Set GITHUB_TOKEN for a
// higher API rate limit; public repos work without it.

const headers = {
  accept: 'application/vnd.github+json',
  'user-agent': 'skill-fetch-script',
  ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

export async function api(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) {
    const err = new Error(`GitHub API ${path} answered ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// The file exactly as committed: bytes, no decoding or line-ending changes.
export async function rawFile(repo, sha, path) {
  const url = `https://raw.githubusercontent.com/${repo}/${sha}/${path.split('/').map(encodeURIComponent).join('/')}`;
  const res = await fetch(url, { headers: { 'user-agent': headers['user-agent'] } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

// Where the repo keeps its license, as GitHub detects it at this commit.
export async function licenseOf(repo, sha) {
  try {
    const lic = await api(`/repos/${repo}/license?ref=${sha}`);
    return { spdx: lic.license?.spdx_id ?? 'NOASSERTION', path: lic.path };
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

export function licenseFileName(repo) {
  return `${repo.replace('/', '--')}.txt`;
}
