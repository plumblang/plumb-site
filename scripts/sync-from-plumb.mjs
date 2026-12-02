#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const PLUMB_ROOT = process.env.PLUMB_REPO
  ? path.resolve(process.env.PLUMB_REPO)
  : path.resolve(SITE_ROOT, '..', 'plumb');

const refIdx = process.argv.indexOf('--ref');
const GIT_REF = refIdx !== -1 ? process.argv[refIdx + 1] : process.env.PLUMB_REF || null;

if (!fs.existsSync(path.join(PLUMB_ROOT, 'guide'))) {
  console.error(`Cannot find Plumb repository at ${PLUMB_ROOT}. Set PLUMB_REPO=/path/to/plumb.`);
  process.exit(1);
}

function readPlumbFile(relPath) {
  if (GIT_REF) {
    return execFileSync('git', ['-C', PLUMB_ROOT, 'show', `${GIT_REF}:${relPath}`], {
      encoding: 'utf8',
    });
  }
  return fs.readFileSync(path.join(PLUMB_ROOT, relPath), 'utf8');
}

const CHAPTERS = [
  {
    file: '01-mental-model.md',
    slug: 'mental-model',
    order: 1,
    section: 'Fundamentals',
    shortTitle: 'Mental Model',
    description:
      'How Plumb separates scientific meaning, raw data, and integrity hashes to catch hidden epistemic and statistical plumbing.',
  },
  {
    file: '02-quickstart.md',
    slug: 'quickstart',
    order: 2,
    section: 'Fundamentals',
    shortTitle: 'Quickstart',
    description:
      'Write, format, lock, check, and trace your first .plumb module from scratch in five minutes.',
  },
  {
    file: '03-language.md',
    slug: 'language',
    order: 3,
    section: 'Language & Semantics',
    shortTitle: 'Language Reference',
    description:
      'Complete lexical rules, physical units, declarations, expressions, and JSON data artifact schemas for .plumb.',
  },
  {
    file: '04-biases-and-errors.md',
    slug: 'biases-and-errors',
    order: 4,
    section: 'Language & Semantics',
    shortTitle: 'Uncertainties, Biases & Selection',
    description:
      'The explicit affine forward model separating statistical covariance, shared nuisances, deterministic bounds, and selection.',
  },
  {
    file: '05-composition-and-ladders.md',
    slug: 'composition-and-ladders',
    order: 5,
    section: 'Language & Semantics',
    shortTitle: 'Composition & Ladders',
    description:
      'Stacking modules across rungs, provenance lineage, refusing circular calibration, and Minimal Conflict Cores (MUS).',
  },
  {
    file: '06-verdicts-and-receipts.md',
    slug: 'verdicts-and-receipts',
    order: 6,
    section: 'Verification & Tooling',
    shortTitle: 'Verdicts, Receipts & CLI',
    description:
      'Every algebraic disposition, expect syntax, tamper-evident receipt.json structure, and full CLI command reference.',
  },
  {
    file: '07-checkers-and-diagnostics.md',
    slug: 'checkers-and-diagnostics',
    order: 7,
    section: 'Verification & Tooling',
    shortTitle: 'Checkers & Diagnostics',
    description:
      'Built-in claim and comparison kernels, Lean 4 certificate integration, and diagnostic error codes (P0xxx).',
  },
  {
    file: '08-std-reference.md',
    slug: 'std-reference',
    order: 8,
    section: 'Verification & Tooling',
    shortTitle: 'Standard Library (std/)',
    description:
      'Reference for the lockfile-pinned physical constants, metrology, astronomy, cosmology, quantum, and particle modules.',
  },
];

const FILE_TO_SLUG = new Map(CHAPTERS.map((c) => [c.file, c.slug]));

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function docWebPath(slug) {
  return slug === 'quickstart' ? '/docs' : `/docs/${slug}`;
}

function rewriteLinks(md) {
  return md
    .replace(/\]\((?:\.\/|guide\/)?(0[1-8]-[a-z0-9-]+\.md)(#[^)]+)?\)/g, (_, file, hash = '') => {
      const slug = FILE_TO_SLUG.get(file);
      return slug ? `](${docWebPath(slug)}${hash})` : `](${file}${hash})`;
    })
    .replace(/\]\((?:\.\/|guide\/)?SUMMARY\.md\)/g, '](/docs)')
    .replace(/\]\(\.\.\/llms\.txt\)/g, '](/llms.txt)')
    .replace(/\]\(\.\.\/README\.md\)/g, '](/)');
}

function headingPlainText(rawHeading) {
  return rawHeading
    .replace(/^\d+(\.\d+)*\.?\s+/, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

function stripMarkdownForSearch(md) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_~$|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 1. Sync TextMate grammar (Plumb lexer)
const syntaxDir = path.join(SITE_ROOT, 'src', 'syntax');
ensureDir(syntaxDir);
fs.writeFileSync(
  path.join(syntaxDir, 'plumb.tmLanguage.json'),
  readPlumbFile('editors/vscode/syntaxes/plumb.tmLanguage.json'),
  'utf8',
);

// 2. Sync brand assets (preserve site monochrome #0A0A0A / #EDEDED on SVGs)
const brandDir = path.join(SITE_ROOT, 'public', 'brand');
ensureDir(brandDir);
const logoSrcDir = path.join(PLUMB_ROOT, 'assets', 'logo');
const monochromeSvg = (svg) =>
  svg
    .replaceAll('#14171C', '#0A0A0A')
    .replaceAll('#14171c', '#0A0A0A')
    .replaceAll('#F5F4F0', '#EDEDED')
    .replaceAll('#f5f4f0', '#EDEDED');
if (fs.existsSync(logoSrcDir)) {
  for (const entry of fs.readdirSync(logoSrcDir)) {
    const srcPath = path.join(logoSrcDir, entry);
    const dstPath = path.join(brandDir, entry);
    if (entry.endsWith('.svg')) {
      fs.writeFileSync(dstPath, monochromeSvg(fs.readFileSync(srcPath, 'utf8')), 'utf8');
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
  fs.copyFileSync(path.join(brandDir, 'plumb-icon.svg'), path.join(SITE_ROOT, 'public', 'favicon.svg'));
  fs.copyFileSync(path.join(logoSrcDir, 'favicon.ico'), path.join(SITE_ROOT, 'public', 'favicon.ico'));
}

// 3. Sync guide chapters -> src/content/docs/*.md + search index + llms-full.txt
const docsOutDir = path.join(SITE_ROOT, 'src', 'content', 'docs');
ensureDir(docsOutDir);

const searchEntries = [];
const llmsFullChunks = [];

for (const chapter of CHAPTERS) {
  const raw = readPlumbFile(`guide/${chapter.file}`);
  llmsFullChunks.push(raw.trim());

  const titleMatch = raw.match(/^#\s+(.+)$/m);
  const rawTitle = titleMatch ? titleMatch[1].trim() : chapter.shortTitle;
  const cleanTitle = rawTitle.replace(/^\d+\.\s+/, '').replace(/`([^`]+)`/g, '$1');
  const bodyWithoutH1 = raw
    .replace(/^#\s+.+\r?\n+/, '')
    .replace(/^This is the complete syntax reference for `\.plumb` modules\.\r?\n+/, '')
    .replace(/^## Rule 2: Shared Biases Pool Coherently and Cancel Exactly$/m, '## Rule 2: Shared biases pool coherently and cancel exactly')
    .replace(/^## Rule 3: Never Double-Count Nuisances/m, '## Rule 3: Never double-count nuisances')
    .replace(/^## Rule 4: Selection Stages/m, '## Rule 4: Selection stages');
  const rewritten = rewriteLinks(bodyWithoutH1);

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(cleanTitle)}`,
    `shortTitle: ${JSON.stringify(chapter.shortTitle)}`,
    `chapter: ${chapter.order}`,
    `order: ${chapter.order}`,
    `section: ${JSON.stringify(chapter.section)}`,
    `description: ${JSON.stringify(chapter.description)}`,
    '---',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(docsOutDir, `${chapter.slug}.md`), frontmatter + rewritten, 'utf8');

  // Index chapter + H2 sections using github-slugger to match Astro's exact heading IDs
  const chapterHref = docWebPath(chapter.slug);
  searchEntries.push({
    title: cleanTitle,
    chapter: `0${chapter.order}`,
    section: chapter.section,
    href: chapterHref,
    snippet: stripMarkdownForSearch(rewritten).slice(0, 800),
  });

  const slugger = new GithubSlugger();
  // Walk all headings (H2-H6) in document order so duplicate-heading suffixes match rehype-slug
  const allHeadings = [...rewritten.matchAll(/^(#{2,6})\s+(.+)$/gm)];
  for (let i = 0; i < allHeadings.length; i++) {
    const match = allHeadings[i];
    const depth = match[1].length;
    const plain = headingPlainText(match[2]);
    const id = slugger.slug(plain);
    if (depth !== 2) continue;
    const start = match.index + match[0].length;
    const nextH2 = allHeadings.slice(i + 1).find((m) => m[1].length === 2);
    const end = nextH2 ? nextH2.index : rewritten.length;
    const bodySlice = stripMarkdownForSearch(rewritten.slice(start, end)).slice(0, 800);
    searchEntries.push({
      title: plain,
      chapter: `0${chapter.order} · ${chapter.shortTitle}`,
      section: chapter.section,
      href: `${chapterHref}#${id}`,
      snippet: bodySlice,
    });
  }
}

// 4. Sync llms.txt (with absolute web Markdown doc routes) & generate llms-full.txt + search index
const SITE_URL = 'https://plumb-lang.sh';
const rawLlms = readPlumbFile('llms.txt');
const webLlmsBody = rawLlms
  .replace(/\]\((?:\.\/|guide\/)?(0[1-8]-[a-z0-9-]+\.md)(#[^)]+)?\)/g, (_, file, hash = '') => {
    const slug = FILE_TO_SLUG.get(file);
    return slug ? `](${SITE_URL}/docs/${slug}.md${hash})` : `](${file}${hash})`;
  })
  .replace(/\]\((?:\.\/|guide\/)?SUMMARY\.md\)/g, `](${SITE_URL}/docs)`)
  .replace(/\]\(\.\.\/llms\.txt\)/g, `](${SITE_URL}/llms.txt)`)
  .replace(/\]\(\.\.\/README\.md\)/g, `](${SITE_URL}/)`)
  .replace('## Guide Pages (`guide/`)', '## Guide Pages (Raw Markdown at `/docs/<slug>.md`)');
const agentMeta = [
  '',
  `- Website: ${SITE_URL}`,
  `- Full single-file guide: ${SITE_URL}/llms-full.txt`,
  `- Install (macOS / Linux): \`curl -LsSf ${SITE_URL}/install.sh | sh\` or \`brew install sprajs/tap/plumb\``,
  `- Install (Windows): \`irm ${SITE_URL}/install.ps1 | iex\` or \`scoop bucket add sprajs https://github.com/sprajs/scoop-bucket && scoop install sprajs/plumb\``,
  `- Install (Cargo / npm): \`cargo install plumb-lang\` or \`npm install -g plumb-lang\` (\`npx plumb-lang\`)`,
  `- Repository & Releases: https://github.com/sprajs/plumb`,
].join('\n');
const webLlms = webLlmsBody.replace(
  /(^> .+(?:\r?\n> .+)*)/m,
  `$1\n${agentMeta}`,
);
fs.writeFileSync(path.join(SITE_ROOT, 'public', 'llms.txt'), webLlms, 'utf8');
fs.writeFileSync(
  path.join(SITE_ROOT, 'public', 'llms-full.txt'),
  llmsFullChunks.join('\n\n---\n\n') + '\n',
  'utf8',
);
fs.writeFileSync(
  path.join(SITE_ROOT, 'public', 'docs-search.json'),
  JSON.stringify(searchEntries, null, 2),
  'utf8',
);

console.log(
  `Synced ${CHAPTERS.length} docs chapters, Plumb TextMate grammar, brand assets, llms.txt, llms-full.txt, and ${searchEntries.length} search entries.`,
);
