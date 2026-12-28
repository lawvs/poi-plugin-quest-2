import {
  createFilterPredicate,
  presetFilter,
  type FilterRule,
} from '@fn-sphere/filter'
import { useMemo } from 'react'
import { usePluginTranslation } from '../poi/hooks'
import type { UnionQuest } from '../questHelper'
import { useStore } from '../store'
import {
  filterableQuestSchema,
  mapQuestToFilterable,
  type FilterableQuest,
} from './schema'

export { PresetCollection } from './presetCollection'

type Translate = (key: string) => string

function describeRule(rule: FilterRule, text: Translate): string {
  const prefix = rule.invert ? text('operatorNot') + ' ' : ''
  if (rule.type === 'FilterGroup') {
    const joiner = text(rule.op === 'and' ? 'operatorAnd' : 'operatorOr')
    return (
      prefix +
      rule.conditions
        .map((c) =>
          c.type === 'FilterGroup'
            ? '(' + describeRule(c, text) + ')'
            : describeRule(c, text),
        )
        .join(' ' + joiner + ' ')
    )
  }
  const field = rule.path?.[0] as keyof FilterableQuest
  const label = filterableQuestSchema.shape[field]?.description
  if (!label || !rule.name) return ''
  const value = rule.args.map((arg) => {
    if (Array.isArray(arg)) return arg.map(text).join(', ')
    return field === 'category' || field === 'frequency'
      ? text(String(arg))
      : String(arg)
  })
  return prefix + [text(label), text(rule.name), ...value].join(' ')
}

export function usePresetResults(quests: UnionQuest[]) {
  const {
    store: { filterPresets, activePresetId, advancedSearchMode },
  } = useStore()
  const { t } = usePluginTranslation()
  const data = useMemo(() => {
    if (!advancedSearchMode) return
    const rows = quests.map(mapQuestToFilterable)
    const items = filterPresets.map((preset) => {
      const predicate = createFilterPredicate({
        schema: filterableQuestSchema,
        filterFnList: presetFilter,
        filterRule: preset.rule,
      })
      return {
        preset,
        name: 'name' in preset ? preset.name : t(preset.nameKey),
        summary: describeRule(preset.rule, (key) =>
          t(key as Parameters<typeof t>[0]),
        ),
        matches: quests.filter((_, i) => predicate(rows[i])),
      }
    })
    return { rows, items }
  }, [quests, filterPresets, t, advancedSearchMode])
  if (!data) return
  return {
    ...data,
    active: data.items.find((item) => item.preset.id === activePresetId),
  }
}

export type PresetResults = NonNullable<ReturnType<typeof usePresetResults>>
