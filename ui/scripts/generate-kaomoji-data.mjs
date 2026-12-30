// Parse kaomoji from the LDDGO emoticons page.
// Input: ui/src/editor/kaomoji-source.html (saved snapshot of https://www.lddgo.net/common/emoticons)
// Output: ui/src/editor/emoji-data.generated.json (compact format consumed by emojiData.ts)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const src = join(__dirname, '../src/editor/kaomoji-source.html')
const out = join(__dirname, '../src/editor/emoji-data.generated.json')

const html = readFileSync(src, 'utf-8')

// Category ids in page order, with their Chinese display names.
// Anchor id values come directly from the page (id="happy" etc).
const categoryDefs = [
  ['frequently-used', '常用'],
  ['happy', '高兴'],
  ['cute', '卖萌'],
  ['shock', '震惊'],
  ['angry', '生气'],
  ['helpless', '无奈'],
  ['dizzy', '晕'],
  ['apologize', '道歉'],
  ['animal', '动物'],
  ['shy', '害羞'],
  ['cry', '哭'],
  ['kiss', '么么哒'],
  ['sleep', '睡觉'],
  ['bye', '再见'],
  ['arrogant', '傲娇'],
  ['dine', '吃货'],
  ['proud', '得意'],
  ['afraid', '害怕'],
  ['embarrassed', '囧'],
  ['awesome', '赞'],
  ['sad', '难过'],
  ['funny', '贱'],
  ['other', '其他'],
]

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

// Split the page by category anchor divs.
// Each category starts at: <div ... id="CATID">TITLE</div>
// and its <ul class="symbol_list"> follows in the same card.
function extractCategory(catId) {
  const re = new RegExp(`<div[^>]*\\bid=\"${catId}\"[^>]*>(.*?)</div>\\s*<div class=\"layui-card-body\">([\\s\\S]*?)</div>`)
  const m = html.match(re)
  if (!m) {
    return []
  }
  const title = decodeEntities(m[1].trim())
  const body = m[2]
  const items = []
  // each item: <li>...<span ...>SYMBOL(\n or <br>)DESC</span>...</li>
  const liRe = /<li[^>]*>([\s\S]*?)<\/li>/g
  let liMatch
  while ((liMatch = liRe.exec(body)) !== null) {
    const inner = liMatch[1]
    const spanMatch = inner.match(/<span[^>]*>([\s\S]*?)<\/span>/)
    if (!spanMatch) continue
    const spanText = decodeEntities(
      spanMatch[1]
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, ''),
    )
    const lines = spanText.split('\n').map((l) => l.trim()).filter((l) => l.length)
    if (lines.length === 0) continue
    const symbol = lines[0]
    const desc = lines.slice(1).join(' ') || ''
    items.push({ symbol, desc })
  }
  return { title, items }
}

const categories = []
for (const [id, name] of categoryDefs) {
  const { title, items } = extractCategory(id)
  categories.push({ id, name: title || name, items })
}

const total = categories.reduce((n, c) => n + c.items.length, 0)
console.log(`Parsed ${categories.length} categories, ${total} kaomoji`)
for (const c of categories) console.log(`  - ${c.name} (${c.id}): ${c.items.length}`)

// Build compact data consumed by emojiData.ts:
// e: [name, emoji, aliases, tags, version, emoticons]
// c: [id, name, emojiIndexes]
const e = []
const c = []
for (const cat of categories) {
  const indexes = []
  for (const item of cat.items) {
    const idx = e.length
    const name = `k-${String(idx + 1).padStart(3, '0')}`
    const tags = [cat.name]
    if (item.desc) tags.push(item.desc)
    const aliases = []
    if (item.desc) aliases.push(item.desc)
    e.push([name, item.symbol, aliases, tags, 0, 0])
    indexes.push(idx)
  }
  c.push([cat.id, cat.name, indexes])
}

const data = { e, c }
writeFileSync(out, JSON.stringify(data))
console.log(`Wrote ${out} (${e.length} items)`)
