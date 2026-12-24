import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

const baseline = '.github/quest-revisions.json'
const revisions = JSON.parse(readFileSync(baseline, 'utf8'))
const report = []

function questDiff(before, after) {
  const changes = []
  let added = 0
  let removed = 0
  for (const id of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const old = before[id]
    const next = after[id]
    if (isDeepStrictEqual(old, next)) continue

    if (!old) added++
    if (!next) removed++
    const { code, name } = next ?? old
    const lines = [`@@ ${id} · ${code} · ${name} @@`]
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

async function compare(repo, revision, files) {
  const previous = revisions[repo]
  if (previous === revision) return

  const sections = []
  for (const [label, file] of Object.entries(files)) {
    const [before, after] = await Promise.all(
      [previous, revision].map(async (ref) => {
        const url = `https://raw.githubusercontent.com/${repo}/${ref}/${file}`
        const response = await fetch(url)
        if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
        return response.json()
      }),
    )
    const { changes, added, removed } = questDiff(before, after)
    if (!changes.length) continue

    // Bound each preview so a large update cannot crowd out other languages.
    const limit = 7000
    const diff = changes.join('\n').replaceAll('```', '`` `')
    const end = diff.lastIndexOf('\n@@ ', limit)
    const preview =
      diff.length <= limit ? diff : diff.slice(0, end > 0 ? end : limit) + '\n…'
    sections.push(
      [
        `### ${label} · +${added} / −${removed} / ${changes.length - added - removed} modified`,
        '',
        '```diff',
        preview,
        '```',
      ].join('\n'),
    )
  }

  const link = `https://github.com/${repo}/compare/${previous}...${revision}`
  if (!sections.length) return
  report.push(`## ${repo} · [Full diff](${link})`, ...sections)
  revisions[repo] = revision
}

await compare(
  'kcwikizh/kcQuests',
  readFileSync('build/kcQuestsData/DATA_VERSION', 'utf8').trim(),
  {
    简体中文: 'quests-scn.json',
    最新任务: 'quests-scn-new.json',
  },
)

// KCAINFO.kcadata_version can stay unchanged across language updates.
const repo = 'antest1/kcanotify-gamedata'
const head = execFileSync(
  'git',
  [
    'ls-remote',
    '--exit-code',
    `https://github.com/${repo}.git`,
    'refs/heads/master',
  ],
  { encoding: 'utf8' },
).split('\t')[0]
await compare(repo, head, {
  简体中文: 'files/quests-scn.json',
  繁體中文: 'files/quests-tcn.json',
  日本語: 'files/quests-jp.json',
  English: 'files/quests-en.json',
  한국어: 'files/quests-ko.json',
})

writeFileSync(baseline, JSON.stringify(revisions, null, 2) + '\n')
writeFileSync('build/quest-diff.md', report.join('\n\n') || 'No quest changes.')
