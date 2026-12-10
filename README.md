# RankingSkills

**Hand-picked SEO & GEO skills, tested on real sites.**

Each skill here is a single file: its author's `SKILL.md`, unchanged and pinned to a commit. A skill is a prompt, so you can paste it into Claude, ChatGPT or a coding agent as it is, or change it to fit your site. The website, [rankingskills.com](https://rankingskills.com), shows each skill in full with a one-click copy.

> **Status:** just getting started. The site isn't live yet, and these first skills are still being tested.

## Skills

<!-- skills:start -->
| Skill | What it does | From | License |
| --- | --- | --- | --- |
| [robots-ai-crawler-audit](https://rankingskills.com/skills/robots-ai-crawler-audit/) | Audits robots.txt and firewall rules for AI search and training bots, and checks that search bots really get your pages. | [zhuyansen/geo-seo-skills](https://github.com/zhuyansen/geo-seo-skills/blob/5ff9f50cb8e46f9156ec10918a19a219884f3bf6/skills/robots-ai-crawler-audit/SKILL.md) | MIT |
| [llms-txt-validator](https://rankingskills.com/skills/llms-txt-validator/) | Generates and validates /llms.txt, /llms-full.txt, discovery headers and clean .md twins of your pages. | [zhuyansen/geo-seo-skills](https://github.com/zhuyansen/geo-seo-skills/blob/5ff9f50cb8e46f9156ec10918a19a219884f3bf6/skills/llms-txt-validator/SKILL.md) | MIT |
| [on-page](https://rankingskills.com/skills/on-page/) | A fast technical and on-page check, then structural fixes: server-rendered HTML, indexability, title, H1, Q&A headings. | [Illyism/seo-skills](https://github.com/Illyism/seo-skills/blob/8611e46c9252823953d743c0ba5dc55e9d8c4649/seo/on-page/SKILL.md) | MIT |
| [seo-title-optimization](https://rankingskills.com/skills/seo-title-optimization/) | Rewrites and audits page titles and title tags, including H1 alignment and bulk fixes. | [Illyism/seo-skills](https://github.com/Illyism/seo-skills/blob/8611e46c9252823953d743c0ba5dc55e9d8c4649/seo/seo-title-optimization/SKILL.md) | MIT |
| [geo-citability](https://rankingskills.com/skills/geo-citability/) | Scores how likely ChatGPT, Claude, Perplexity and Gemini are to quote a page, with rewrite suggestions. | [zubair-trabzada/geo-seo-claude](https://github.com/zubair-trabzada/geo-seo-claude/blob/989cae01e8ebbc42a9ec798eb9e7cb423f5ec89c/skills/geo-citability/SKILL.md) | MIT |
| [schema-org-graph-builder](https://rankingskills.com/skills/schema-org-graph-builder/) | Builds and audits linked Schema.org JSON-LD with stable @id references. | [zhuyansen/geo-seo-skills](https://github.com/zhuyansen/geo-seo-skills/blob/5ff9f50cb8e46f9156ec10918a19a219884f3bf6/skills/schema-org-graph-builder/SKILL.md) | MIT |
| [vs-and-alternatives](https://rankingskills.com/skills/vs-and-alternatives/) | Builds comparison and alternatives pages on real pricing and real reasons people switch. | [Illyism/seo-skills](https://github.com/Illyism/seo-skills/blob/8611e46c9252823953d743c0ba5dc55e9d8c4649/seo/vs-and-alternatives/SKILL.md) | MIT |
| [in-your-own-words](https://rankingskills.com/skills/in-your-own-words/) | Has the agent restate, in its own words, what it thinks your goals are and the problem you're solving, so you can correct it before it starts. | [cursor/plugins](https://github.com/cursor/plugins/blob/317409ed175db476b48faf419dd5625b6c140201/pstack/skills/in-your-own-words/SKILL.md) | MIT |
<!-- skills:end -->

The raw text of each skill is in [`skills/`](skills/). Its source, commit, license and categories are in [`skills.yml`](skills.yml); the categories themselves are in [`categories.yml`](categories.yml).

## What gets listed

- **Complete in one file.** The skill's folder holds only `SKILL.md`. A skill that needs its own scripts, reference files or a CLI is left out, because copying it would give you only part of it.
- **A license that allows copying.** The license text is kept in [`licenses/`](licenses/).
- **Pinned to a commit.** `skills/<name>.md` is the author's file at the commit in `skills.yml`, byte for byte, so it never changes under you.
- **Tested before it goes in.** A skill has to beat plain Claude Code on real sites, and one that stops passing comes out. Leaving a skill out is the verdict, so there are no scores here.

## Suggest a skill

Open an issue with a link to the skill. Every skill is tested before it goes in, so not every suggestion makes the list.

To send it as a pull request instead:

```sh
npm install
npm run add-skill -- owner/repo path/to/SKILL.md
```

`add-skill` refuses a skill whose folder holds other files, or that no license covers. In a repo that holds many plugins, the license file nearest the skill counts. It writes `skills/<name>.md` and the license file, then prints an entry for `skills.yml`. Add the entry with a one-line `summary` and its `covers` (keys from [`categories.yml`](categories.yml)), then run `npm run readme` to update the table.

`npm run verify-skills` checks every skill and license against GitHub at its pinned commit.

## Credits

Each skill belongs to its author and is shared under its own license, linked from the table above and kept in [`licenses/`](licenses/).
