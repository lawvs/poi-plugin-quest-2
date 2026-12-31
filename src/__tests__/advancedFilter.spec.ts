import type { FilterGroup, SingleFilter } from '@fn-sphere/filter'
import { expect, test } from 'vitest'
import {
  restorePresets,
  savePreset,
  deletePreset,
} from '../store/advancedFilter'

const condition: SingleFilter = {
  type: 'Filter',
  id: 'condition' as SingleFilter['id'],
  path: ['frequency'],
  name: 'enumEquals',
  args: ['Daily'],
}
const rule: FilterGroup = {
  type: 'FilterGroup',
  id: 'group' as FilterGroup['id'],
  op: 'and',
  conditions: [condition],
}
const example = { id: 'daily', name: 'Daily', rule }
const initial = { filterPresets: [example], activePresetId: null }

test('seed examples for new and legacy empty stores but respect a saved empty collection', () => {
  expect(restorePresets({}, [example])).toEqual(initial)
  expect(
    restorePresets({ filterPresets: [], showFilterBuilder: true }, [example]),
  ).toEqual(initial)
  expect(
    restorePresets({ filterPresets: [] }, [example]).filterPresets,
  ).toEqual([])
})

test('save selects a preset and edits replace it in place', () => {
  const added = { ...example, id: 'personal', name: 'Personal' }
  const created = savePreset(initial, added)
  expect(created.activePresetId).toBe(added.id)
  const changed = {
    ...added,
    name: 'Changed',
    rule: { ...rule, conditions: [{ ...condition, args: ['Weekly'] }] },
  }
  const edited = savePreset(created, changed)
  expect(edited.filterPresets).toEqual([example, changed])
  expect(restorePresets(JSON.parse(JSON.stringify(edited)), [example])).toEqual(
    edited,
  )
  expect(deletePreset(edited, example.id).activePresetId).toBe(added.id)
  expect(deletePreset(edited, added.id)).toEqual(initial)
})

test('legacy rules survive migration without duplicating the active preset', () => {
  const old = { filterPresets: [example], activePresetId: example.id }
  expect(restorePresets({ ...old, filterRule: rule }, [])).toEqual(old)
  const draft = { ...rule, conditions: [{ ...condition, args: ['Monthly'] }] }
  const migrated = restorePresets({ ...old, filterRule: draft }, [])
  expect(migrated.filterPresets).toHaveLength(2)
  expect(migrated.filterPresets[0]).toEqual(example)
  expect(migrated.filterPresets[1]).toMatchObject({
    id: migrated.activePresetId,
    rule: draft,
  })
  expect(restorePresets(migrated, [])).toEqual(migrated)
})

test('ignore an empty legacy editor and stale selection', () => {
  const blank = { ...rule, conditions: [{ ...condition, args: [] }] }
  expect(
    restorePresets(
      { ...initial, activePresetId: 'missing', filterRule: blank },
      [],
    ),
  ).toEqual(initial)
})
