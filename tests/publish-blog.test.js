// Run with: node tests/publish-blog.test.js
const assert = require('assert')
const fs = require('fs')
const path = require('path')
process.chdir(path.join(__dirname, '..'))
const m = require('../scripts/publish-blog.js')
let n = 0
const t = (name, fn) => { fn(); n++ }
const quiet = () => {}

t('skips a header row with empty status', () => {
  const r = m.pickNextRow([['Title', ''], ['How to Read the Airbnb Earnings CSV', '']], quiet)
  assert.deepStrictEqual(r, { title: 'How to Read the Airbnb Earnings CSV', row: 2 })
})
t('skips a header row with Status in B1', () => {
  const r = m.pickNextRow([['Post title', 'Status'], ['Airbnb Payout Report Basics', '']], quiet)
  assert.strictEqual(r.row, 2)
})
t('skips published and off-topic rows', () => {
  const r = m.pickNextRow([
    ['Airbnb Payout Report Basics', 'Published'],
    ['What Is a Good ROAS for TikTok Ads?', ''],
    ['How Co-Hosts Split Airbnb Payouts', ''],
  ], quiet)
  assert.strictEqual(r.row, 3)
})
t('returns null when nothing is left', () => {
  assert.strictEqual(m.pickNextRow([['Title', 'Status'], ['Meta Ads Benchmarks', '']], quiet), null)
})
t('categories', () => {
  assert.strictEqual(m.pickCategory('Airbnb 1099-K for Hosts'), 'Tax prep')
  assert.strictEqual(m.pickCategory('How to Make an Owner Statement'), 'Owner statements')
  assert.strictEqual(m.pickCategory('Matching Airbnb Payouts to Bookings'), 'Payout reports')
})
t('tax prompt adds the not tax advice rule, others do not', () => {
  assert.ok(m.buildPrompt('Airbnb Taxes', 'Tax prep').includes('not tax advice'))
  assert.ok(!m.buildPrompt('Payout Reports', 'Payout reports').includes('not tax advice'))
  assert.ok(!/[\u2014\u2013]/.test(m.buildPrompt('x', 'Tax prep')), 'prompt has no dashes')
  assert.ok(!/break-even/i.test(m.buildPrompt('x', 'Bookkeeping')), 'prompt is not about ad ROAS')
})
t('cleanText removes dashes', () => {
  assert.strictEqual(m.cleanText('Fees \u2014 and taxes'), 'Fees, and taxes')
  assert.strictEqual(m.cleanText('pages 3\u20135'), 'pages 3 to 5')
})
const para = 'You can check every payout against the booking it came from, one line at a time, and it takes less time than you think. '.repeat(6)
const good = { description: 'A plain guide for hosts.', readTime: '6 min read', sections: [
  { paragraphs: [para, para] }, { heading: 'One', paragraphs: [para] }, { heading: 'Two', paragraphs: [para] }, { heading: 'Three', paragraphs: [para] } ] }
t('validate passes a clean post', () => assert.deepStrictEqual(m.validatePost(good), []))
t('validate catches placeholders and banned words', () => {
  const bad = JSON.parse(JSON.stringify(good)); bad.sections[1].paragraphs[0] += ' Call [Owner Name] to leverage this.'
  const p = m.validatePost(bad).join(' ')
  assert.ok(p.includes('placeholder') && p.includes('leverage'))
})
t('validate catches a heading on the intro', () => {
  const bad = JSON.parse(JSON.stringify(good)); bad.sections[0].heading = 'Intro'
  assert.ok(m.validatePost(bad).length > 0)
})
t('safeSlug never reuses an old redirected URL', () => {
  const legacy = JSON.parse(fs.readFileSync('legacy-redirects.json', 'utf8'))
  const old = legacy.find((r) => r.from === '/blog/roas-vs-roi')
  assert.ok(old)
  assert.strictEqual(m.safeSlug('ROAS vs ROI'), 'roas-vs-roi-2')
})
t('template has the converter layout and no ad placeholder', () => {
  const tsx = m.generateTSX('x', 'A "quoted" title', '2026-12-16', 'Tax prep', good)
  assert.ok(tsx.includes('ArticleLayout'))
  assert.ok(!/Advertisement|Break-Even/i.test(tsx))
  assert.ok(tsx.includes('"showTaxNote": true'))
})
console.log('ALL PASSED: ' + n + ' publish script checks')
