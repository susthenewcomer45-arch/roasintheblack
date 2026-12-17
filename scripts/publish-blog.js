#!/usr/bin/env node
'use strict'

// Auto-publisher for roasintheblack.com (ROAS, Rental Owner Accounting Statements).
// Runs on a schedule from .github/workflows/publish-blog.yml. Reads the next unpublished
// title from the Google Sheet (column A = title, column B = status), writes a post for
// Airbnb and short-term rental hosts, commits it, and marks the row Published.

require('dotenv').config({ path: '.env.local' })

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const SHEET_ID = process.env.GOOGLE_SHEET_ID
const CREDENTIALS_FILE = 'service-account-key.json'
const GENERATED_POSTS_PATH = path.join('src', 'lib', 'generated-posts.json')
const LEGACY_REDIRECTS_PATH = 'legacy-redirects.json'
const MAX_ATTEMPTS = 3

// Header cells that mean "this row is a header, not a topic"
const HEADER_TITLES = ['title', 'titles', 'topic', 'topics', 'post title', 'blog title', 'headline']
const HEADER_STATUSES = ['status', 'published', 'state']

// A topic must be about hosting money matters, or it is skipped (never marked published).
// This keeps leftover ad ROAS titles in the sheet from turning into off-topic posts.
const TOPIC_KEYWORDS = [
  'airbnb', 'vrbo', 'host', 'hosting', 'co-host', 'cohost', 'short-term', 'short term', 'str ', 'vacation rental',
  'rental', 'guest', 'booking', 'reservation', 'payout', 'owner statement', 'owner', 'listing', 'cleaning fee',
  'occupancy tax', 'lodging tax', 'bookkeeping', 'schedule e', 'schedule c', '1099', 'property manager',
  'property management', 'turnover', 'nightly', 'earnings csv', 'airbnb csv',
  'short let', 'short-let', 'holiday let', 'cedolare secca', 'alojamento local', 'vacation home',
]

// Categories shown on the post and in the article list. First match wins.
const CATEGORIES = [
  { name: 'Tax prep', words: ['tax', 'cedolare', '1099', 'schedule e', 'schedule c', 'deduct', 'depreciation', 'irs', 'vat', 'withholding'] },
  { name: 'Owner statements', words: ['owner statement', 'owner report', 'property owner', 'co-host', 'cohost', 'property manager', 'management fee'] },
  { name: 'Payout reports', words: ['payout', 'csv', 'export', 'earnings report', 'transaction', 'reservations report', 'reconcile', 'match'] },
  { name: 'Investing', words: ['invest', 'flip', 'buy', 'keep', 'mortgage', 'cash flow', 'cap rate', 'arbitrage', 'sell'] },
  { name: 'Bookkeeping', words: ['bookkeeping', 'books', 'expense', 'spreadsheet', 'quickbooks', 'accounting', 'receipt'] },
]

const BANNED_WORDS = [
  'crucial', 'leverage', 'unlock', 'delve', 'navigate the', 'game-changer', 'game changer', 'in today\'s',
  'seamless', 'robust', 'elevate', 'empower', 'landscape', 'treasure trove', 'look no further', 'buckle up',
]

// Things that mean the model left a gap for a human to fill
const PLACEHOLDER_PATTERNS = [
  /\[[^\]]{1,40}\]/, /\{\{?[^}]{1,40}\}?\}/, /lorem ipsum/i, /\bTBD\b/, /\bTODO\b/, /\bXX+\b/, /\bINSERT\b/i,
  /your (city|state|county|name) here/i, /<[a-z]+>/i,
]

// ---------------------------------------------------------------------------
// Google Sheets helpers
// ---------------------------------------------------------------------------

function getCredentials() {
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
  }
  if (fs.existsSync(CREDENTIALS_FILE)) {
    return JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf8'))
  }
  throw new Error(
    'No Google credentials found. Set GOOGLE_SERVICE_ACCOUNT_JSON env var ' +
    'or place the key file at ' + CREDENTIALS_FILE + '.'
  )
}

async function getSheets() {
  const { google } = require('googleapis')
  const credentials = getCredentials()
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  return google.sheets({ version: 'v4', auth })
}

function isHeaderRow(title, status, index) {
  const t = title.trim().toLowerCase()
  const s = status.trim().toLowerCase()
  if (HEADER_TITLES.includes(t)) return true
  if (index === 0 && HEADER_STATUSES.includes(s)) return true
  return false
}

function isOnTopic(title) {
  const t = ' ' + title.toLowerCase() + ' '
  return TOPIC_KEYWORDS.some((k) => t.includes(k))
}

// Pure function so it can be tested without the Sheets API.
// rows: array of [title, status]. Returns { title, row } (row is 1-indexed) or null.
function pickNextRow(rows, log = console.log) {
  for (let i = 0; i < rows.length; i++) {
    const title = (rows[i] && rows[i][0] ? String(rows[i][0]) : '').trim()
    const status = (rows[i] && rows[i][1] ? String(rows[i][1]) : '').trim()
    if (!title || status) continue
    if (isHeaderRow(title, status, i)) {
      log('  Skipping header row ' + (i + 1) + ': "' + title + '"')
      continue
    }
    if (!isOnTopic(title)) {
      log('  Skipping off-topic row ' + (i + 1) + ' (left unmarked): "' + title + '"')
      continue
    }
    return { title, row: i + 1 }
  }
  return null
}

async function getNextUnpublishedRow(sheets) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: 'Sheet1!A:B',
  })
  return pickNextRow(res.data.values || [])
}

async function markPublished(sheets, row) {
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: 'Sheet1!B' + row,
    valueInputOption: 'RAW',
    requestBody: { values: [['Published']] },
  })
}

// ---------------------------------------------------------------------------
// Writing the post
// ---------------------------------------------------------------------------

function pickCategory(title) {
  const t = title.toLowerCase()
  for (const c of CATEGORIES) if (c.words.some((w) => t.includes(w))) return c.name
  return 'Bookkeeping'
}

function buildPrompt(title, category) {
  const taxLine = category === 'Tax prep'
    ? '\n- This is a tax topic. Explain general ideas only. Do not state tax rates, dollar thresholds, filing deadlines or form rules as facts for the reader, because they change and depend on where the reader lives. Tell the reader to confirm with a tax professional or their tax authority. The site adds a "not tax advice" note under the post, so do not write your own disclaimer paragraph.'
    : ''
  return 'Write a blog post of about 800 words for roasintheblack.com.\n\n' +
    'Title: "' + title + '"\n' +
    'Category: ' + category + '\n\n' +
    'Who reads it: Airbnb and short-term rental hosts, co-hosts, small property managers and the bookkeepers who help them. ' +
    'They care about payout reports, owner statements, bookkeeping and getting ready for tax time. Many of them lost Airbnb\'s ' +
    'reservations spreadsheet export in 2026 and now work from the earnings CSV, which lists transactions (reservation, payout, ' +
    'adjustment, resolution, co-host payout and tax rows) instead of one row per booking.\n\n' +
    'About the site: roasintheblack.com hosts ROAS (Rental Owner Accounting Statements), a free converter that reads the Airbnb ' +
    'earnings CSV in the browser, without uploading it, and gives one row per reservation, a monthly summary per listing and a ' +
    'printable owner statement, in English, Spanish, Portuguese, Italian and Greek. It is independent and not connected to Airbnb.\n\n' +
    'Voice: write like an experienced host explaining something to a friend over coffee. Plain words, short paragraphs, ' +
    'direct and practical. Use "you". Vary sentence length. No hype, no filler intro, no summary that repeats the post.\n\n' +
    'Return ONLY valid JSON, no markdown fences and no commentary, in this exact structure:\n' +
    '{\n' +
    '  "description": "meta description under 155 characters",\n' +
    '  "readTime": "6 min read",\n' +
    '  "sections": [\n' +
    '    { "paragraphs": ["intro paragraph 1", "intro paragraph 2"] },\n' +
    '    { "heading": "Section heading", "paragraphs": ["paragraph 1", "paragraph 2"] }\n' +
    '  ]\n' +
    '}\n\n' +
    'Rules:\n' +
    '- First section has NO heading (intro only, 2 paragraphs). 5 to 6 sections total, about 800 words.\n' +
    '- Each paragraph is plain text. No HTML, no markdown, no bullet characters.\n' +
    '- Never use em dashes or en dashes. Use commas, periods or the word "to" instead.\n' +
    '- Never leave placeholders or blanks such as [name], [city], {amount}, XX, TBD or "insert here". Every sentence must be finished.\n' +
    '- Do not make up statistics, survey results, percentages, quotes, studies, people or personal stories. If you use numbers, ' +
    'make it a clearly labeled simple example ("say a booking grossed 1,000 dollars") and keep the math correct.\n' +
    '- Do not invent Airbnb features, menu names or policies. If you mention where something is in Airbnb, say menus can change.\n' +
    '- Do not mention any price, plan or upgrade for ROAS. It is free.\n' +
    '- In the last section, point the reader to the free converter at roasintheblack.com where it genuinely helps, in one or two natural sentences.\n' +
    '- Do not use these words or phrases: ' + BANNED_WORDS.map((w) => '"' + w + '"').join(', ') + '.' +
    taxLine
}

// Replace dash characters with plain punctuation as a safety net.
function cleanText(s) {
  return String(s)
    .replace(/\s*\u2014\s*/g, ', ')
    .replace(/(\d)\s*\u2013\s*(\d)/g, '$1 to $2')
    .replace(/\s*\u2013\s*/g, ', ')
    .replace(/ ,/g, ',')
    .replace(/,\s*,/g, ',')
    .trim()
}

function cleanPost(post) {
  return {
    description: cleanText(post.description || ''),
    readTime: cleanText(post.readTime || '6 min read'),
    sections: (post.sections || []).map((s) => {
      const out = {}
      if (s.heading) out.heading = cleanText(s.heading)
      out.paragraphs = (s.paragraphs || []).map(cleanText).filter(Boolean)
      return out
    }),
  }
}

// Returns a list of problems; empty means the post is OK to publish.
function validatePost(post) {
  const problems = []
  if (!post.description) problems.push('missing description')
  if (!Array.isArray(post.sections) || post.sections.length < 4) problems.push('too few sections')
  else if (post.sections[0].heading) problems.push('first section has a heading')
  const all = [post.description, ...(post.sections || []).flatMap((s) => [s.heading || '', ...(s.paragraphs || [])])].join('\n')
  if (/[\u2014\u2013]/.test(all)) problems.push('dash characters left')
  for (const re of PLACEHOLDER_PATTERNS) if (re.test(all)) problems.push('placeholder: ' + re)
  const lower = all.toLowerCase()
  for (const w of BANNED_WORDS) if (lower.includes(w)) problems.push('banned word: ' + w)
  const words = all.split(/\s+/).filter(Boolean).length
  if (words < 500) problems.push('too short (' + words + ' words)')
  return problems
}

async function generatePost(title, category) {
  const Anthropic = require('@anthropic-ai/sdk')
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const prompt = buildPrompt(title, category)
  let lastProblems = []
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    })
    const raw = message.content[0].text.trim()
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    let parsed
    try {
      parsed = JSON.parse(cleaned)
    } catch (err) {
      lastProblems = ['invalid JSON: ' + err.message]
      console.log('  Attempt ' + attempt + ' failed: ' + lastProblems.join('; '))
      continue
    }
    const post = cleanPost(parsed)
    const problems = validatePost(post)
    if (problems.length === 0) return post
    lastProblems = problems
    console.log('  Attempt ' + attempt + ' failed checks: ' + problems.join('; '))
  }
  throw new Error('Post did not pass checks after ' + MAX_ATTEMPTS + ' attempts: ' + lastProblems.join('; '))
}

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
    .replace(/-$/, '')
}

// Old ad ROAS URLs redirect elsewhere, so a new post must never reuse one of those slugs.
function safeSlug(title) {
  let slug = slugify(title)
  let taken = new Set()
  if (fs.existsSync(LEGACY_REDIRECTS_PATH)) {
    taken = new Set(JSON.parse(fs.readFileSync(LEGACY_REDIRECTS_PATH, 'utf8')).map((r) => r.from))
  }
  let n = 2
  const base = slug
  while (taken.has('/blog/' + slug) || fs.existsSync(path.join('src', 'app', 'blog', slug))) {
    slug = base + '-' + n++
  }
  return slug
}

function generateTSX(slug, title, date, category, post) {
  const data = {
    slug,
    title,
    description: post.description,
    date,
    readTime: post.readTime,
    category,
    sections: post.sections,
    showTaxNote: category === 'Tax prep',
  }
  const json = JSON.stringify(data, null, 2)
  const t = JSON.stringify(title + ' | ROAS')
  const d = JSON.stringify(post.description)
  const url = JSON.stringify('https://roasintheblack.com/blog/' + slug)
  return '// Auto-generated ' + date + ' by scripts/publish-blog.js. Do not edit by hand.\n' +
    "import type { Metadata } from 'next'\n" +
    "import ArticleLayout from '@/components/ArticleLayout'\n\n" +
    'const post = ' + json + '\n\n' +
    'export const metadata: Metadata = {\n' +
    '  title: { absolute: ' + t + ' },\n' +
    '  description: ' + d + ',\n' +
    '  alternates: { canonical: ' + url + ' },\n' +
    '  openGraph: { title: ' + t + ', description: ' + d + ', url: ' + url + ", type: 'article' },\n" +
    '}\n\n' +
    'export default function BlogPost() {\n' +
    '  return <ArticleLayout {...post} />\n' +
    '}\n'
}

function updateGeneratedPosts(entry) {
  let posts = []
  if (fs.existsSync(GENERATED_POSTS_PATH)) {
    try {
      posts = JSON.parse(fs.readFileSync(GENERATED_POSTS_PATH, 'utf8'))
    } catch {
      posts = []
    }
  }
  if (posts.find((p) => p.slug === entry.slug)) {
    console.log('  Slug "' + entry.slug + '" already in manifest, skipping duplicate')
    return
  }
  posts.unshift(entry)
  fs.writeFileSync(GENERATED_POSTS_PATH, JSON.stringify(posts, null, 2) + '\n', 'utf8')
}

// ---------------------------------------------------------------------------
// Git push
// ---------------------------------------------------------------------------

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' })
}

function gitPush(slug, title) {
  run('git config user.email "actions@github.com"')
  run('git config user.name "GitHub Actions"')
  run('git add "src/app/blog/' + slug + '/page.tsx" "' + GENERATED_POSTS_PATH + '"')
  run('git commit -m "Auto-publish: ' + title.replace(/"/g, '\\"') + '"')
  run('git push')
  console.log('Pushed to GitHub')
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  if (!SHEET_ID) throw new Error('GOOGLE_SHEET_ID is not set')
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is not set')

  console.log('Connecting to Google Sheets')
  const sheets = await getSheets()

  console.log('Looking for the next unpublished title')
  const next = await getNextUnpublishedRow(sheets)
  if (!next) {
    console.log('No unpublished host topics found. Nothing to publish today.')
    return
  }

  const { title, row } = next
  const slug = safeSlug(title)
  const date = new Date().toISOString().split('T')[0]
  const category = pickCategory(title)
  console.log('Title   : "' + title + '"')
  console.log('Slug    : /blog/' + slug)
  console.log('Category: ' + category)

  console.log('Writing the post')
  const post = await generatePost(title, category)

  const postDir = path.join('src', 'app', 'blog', slug)
  fs.mkdirSync(postDir, { recursive: true })
  fs.writeFileSync(path.join(postDir, 'page.tsx'), generateTSX(slug, title, date, category, post), 'utf8')
  updateGeneratedPosts({ slug, title, description: post.description, date, readTime: post.readTime, category })

  console.log('Marking row ' + row + ' as Published')
  await markPublished(sheets, row)

  gitPush(slug, title)
  console.log('Published: "' + title + '" at https://roasintheblack.com/blog/' + slug)
}

module.exports = {
  pickNextRow, isHeaderRow, isOnTopic, pickCategory, buildPrompt, cleanText, cleanPost, validatePost,
  slugify, safeSlug, generateTSX,
}

if (require.main === module) {
  main().catch((err) => {
    console.error('\nError:', err.message)
    process.exit(1)
  })
}
