---
name: robots-ai-crawler-audit
description: Audit robots.txt and edge WAF behavior across all major AI search and training user-agents. Separates live search citation bots from training scrapers and verifies real HTTP 200 zero-JS responses.
version: 1.1.0
author: Jason Zhu (Yansen Zhu) <https://jasonzhu.ai>
license: MIT
---

# robots.txt & AI Crawler Access Audit

Many SaaS sites accidentally vanish from ChatGPT Search, Perplexity, and Claude because an aggressive `robots.txt` rule or Cloudflare's default *"Block AI Scrapers and Crawlers"* toggle blocks live search bots alongside training scrapers.

## Bot Taxonomy (Never Confuse Search vs. Training)

### Tier 1: Live AI Search & User-Triggered Retrieval (ALLOW for AI Visibility)
- `OAI-SearchBot` — ChatGPT Search index crawler
- `ChatGPT-User` — Live user-triggered fetches inside ChatGPT
- `PerplexityBot` & `Perplexity-User` — Perplexity answer engine crawlers
- `Claude-SearchBot` & `Claude-User` — Anthropic Claude web search & live fetches
- `Googlebot` — Powers Google Search, AI Overviews, and AI Mode (also followed by Brave Search)
- `Bingbot` — Powers Bing & feeds parts of ChatGPT Search

### Tier 2: Foundation Model Training Crawlers (Policy Choice)
- `GPTBot` (OpenAI training)
- `ClaudeBot` (Anthropic training)
- `Google-Extended` (a robots.txt control token for Gemini training, not a crawler: it never fetches pages, so don't probe it; it does **not** block Google Search or AI Overviews)
- `CCBot` (Common Crawl), `Meta-ExternalAgent`, `Bytespider`, `Amazonbot`

## 4-Step Audit Workflow

### Step 1: Parse `/robots.txt`
Check for:
- Accidental `Disallow: /` under `User-agent: *` or specific Tier 1 bots.
- Missing `Sitemap: https://<domain>/sitemap.xml` directive.
- Disallowing `/api/`, `/admin`, `/dashboard`, and infinite search query parameters (`/*?q=`) to protect crawl budget.

### Step 2: Live Edge WAF & User-Agent Probe
`robots.txt` saying `Allow: /` means nothing if Cloudflare / Vercel WAF returns `403 Forbidden` or a JS Challenge page (`cf-mitigated: challenge`). Run live HTTP probes with realistic UAs:
```bash
# the homepage plus 3–5 deep pages from your sitemap
for url in "https://<domain>/" "https://<domain>/<deep-page-1>" "https://<domain>/<deep-page-2>"; do
  for ua in "OAI-SearchBot/1.0" "ChatGPT-User/1.0" "PerplexityBot/1.0" "Perplexity-User/1.0" "Claude-SearchBot/1.0" "Claude-User/1.0" "bingbot/2.0" "Googlebot/2.1" "GPTBot/1.2" "ClaudeBot/1.0"; do
    out=$(curl -s -o /dev/null -D - -w "HTTP %{http_code}" -A "$ua" "$url")
    echo "$url | $ua -> $(echo "$out" | tail -1) $(echo "$out" | grep -i '^cf-mitigated' | tr -d '\r')"
  done
done
```
Any `403`, `429`, or `503` on Tier 1 bots is a **critical visibility blocker**. A `cf-mitigated: challenge` header means a challenge page even when the status is 200. A spoofed user agent from your own IP is not the real bot: firewalls that verify bot IPs (such as Cloudflare verified bots) may treat the real crawler differently, so confirm any block in the firewall logs.

### Step 3: Zero-JS Content Visibility Check
AI search bots rarely execute heavy client-side React/Vue hydration. Fetch the raw HTML without JS and verify:
- Main H1, pricing/feature tables, and a canonical `<link>` that points to the page itself (not the homepage) exist in the initial SSR payload.
- Response time is `< 1500 ms` and uncompressed HTML size is `< 1.5 MB`.

### Step 4: Output Clean `robots.txt` Template
Produce a ready-to-commit `robots.txt` matching the user's policy (either *Open for Search + Training* or *Allow Search Citations, Disallow Training Only*), including a `Content-Signal:` line in robots.txt (Cloudflare's Content Signals Policy) where appropriate and an explicit Cloudflare WAF exception checklist.
