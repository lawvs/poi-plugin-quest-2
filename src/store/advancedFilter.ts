import type { FilterGroup, FilterRule } from '@fn-sphere/filter'

type PresetLabel =
  | 'Daily sorties'
  | 'Weekly expeditions'
  | 'Monthly arsenal'
  | 'Previous filter'
export type Preset = { id: string; rule: FilterGroup } & (
  | { name: string }
  | { nameKey: PresetLabel }
)
export type PresetState = {
  filterPresets: Preset[]
  activePresetId: string | null
}

export type LegacyFilters = {
  filterRule?: FilterGroup | null
  showFilterBuilder?: boolean
}

// Preserve partially filled drafts as well. The editor validates them on save.
function hasDraftInput(rule: FilterRule): boolean {
  if (rule.type === 'FilterGroup') return rule.conditions.some(hasDraftInput)
  return (
    rule.args.length > 0 ||
    rule.name === 'isEmpty' ||
    rule.name === 'isNotEmpty'
  )
}

export function restorePresets(
  saved: Partial<PresetState> & LegacyFilters,
  examples: Preset[],
): PresetState {
  const { filterRule, filterPresets, activePresetId } = saved
  // Only the old editor persisted showFilterBuilder. An empty list after migration is intentional.
  const presets =
    !filterPresets || (!filterPresets.length && 'showFilterBuilder' in saved)
      ? examples
      : filterPresets
  const active = presets.find((p) => p.id === activePresetId)
  // Older versions persisted unsaved changes independently of the selected preset.
  if (
    filterRule &&
    hasDraftInput(filterRule) &&
    JSON.stringify(filterRule) !== JSON.stringify(active?.rule)
  ) {
    const previous: Preset = {
      id: 'previous-filter',
      nameKey: 'Previous filter',
      rule: filterRule,
    }
    return {
      filterPresets: [...presets, previous],
      activePresetId: previous.id,
    }
  }
  return { filterPresets: presets, activePresetId: active?.id ?? null }
}

export function savePreset(
  { filterPresets }: PresetState,
  preset: Preset,
): PresetState {
  const exists = filterPresets.some((p) => p.id === preset.id)
  return {
    filterPresets: exists
      ? filterPresets.map((p) => (p.id === preset.id ? preset : p))
      : [...filterPresets, preset],
    activePresetId: preset.id,
  }
}

export function deletePreset(
  { filterPresets, activePresetId }: PresetState,
  id: string,
): PresetState {
  return {
    filterPresets: filterPresets.filter((p) => p.id !== id),
    activePresetId: activePresetId === id ? null : activePresetId,
  }
}
