import { readFileSync, writeFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

const readJSON = (file) => JSON.parse(readFileSync(file, 'utf8'))
const { version } = readJSON('build/package/package.json')
// The published bundle's source map includes the processed quest JSON.
const { sources, sourcesContent } = readJSON('build/package/dist/index.js.map')
const files = {
  'kcQuestsData/quests-scn.json': 'Kcwiki · 简体中文',
  'kcQuestsData/quests-scn-new.json': 'Kcwiki · New quest IDs',
  'kcanotifyGamedata/quests-scn.json': 'Kcanotify · 简体中文',
  'kcanotifyGamedata/quests-tcn.json': 'Kcanotify · 繁體中文',
  'kcanotifyGamedata/quests-jp.json': 'Kcanotify · 日本語',
  'kcanotifyGamedata/quests-en.json': 'Kcanotify · English',
  'kcanotifyGamedata/quests-ko.json': 'Kcanotify · 한국어',
}

// The new-quest list contains IDs only. All other files are already keyed by ID.
function byId(data) {
  return Array.isArray(data)
    ? Object.fromEntries(data.map((id) => [id, { id }]))
    : data
}

function questDiff(before, after) {
  let added = 0
  let removed = 0
  const changes = []
  for (const id of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const old = before[id]
    const next = after[id]
    if (isDeepStrictEqual(old, next)) continue

    if (!old) added++
    if (!next) removed++
    const { code, name } = next ?? old
    const lines = name ? [`@@ ${id} · ${code} · ${name} @@`] : []
    for (const key of Object.keys({ ...old, ...next })) {
      if (isDeepStrictEqual(old?.[key], next?.[key])) continue
      if (old && key in old) lines.push(`- ${key}: ${JSON.stringify(old[key])}`)
      if (next && key in next)
        lines.push(`+ ${key}: ${JSON.stringify(next[key])}`)
    }
    changes.push(lines.join('\n'))
  }
  return { changes, added, removed }
}

const report = [`## Quest changes since v${version}`]
for (const [file, label] of Object.entries(files)) {
  const before = JSON.parse(sourcesContent[sources.indexOf(`../build/${file}`)])
  const after = readJSON(`build/${file}`)
  const { changes, added, removed } = questDiff(byId(before), byId(after))
  if (!changes.length) continue

  const title = `### ${label} · +${added} / −${removed} / ${changes.length - added - removed} modified`
  const diff = changes.join('\n').replaceAll('```', '`` `')
  const section = (text) => [title, '', '```diff', text, '```'].join('\n')
  console.log(section(diff))
  // Keep room for all seven sections in the PR. The run summary has the full diff.
  const end = diff.lastIndexOf('\n@@ ', 7000)
  report.push(
    section(
      diff.length > 7000 ? diff.slice(0, end > 0 ? end : 7000) + '\n…' : diff,
    ),
  )
}

if (report.length === 1) report.push('No quest changes.')
const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env
report.push(
  `[Full diff](${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID})`,
)
writeFileSync('build/quest-diff.md', report.join('\n\n'))
