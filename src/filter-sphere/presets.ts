import { createFilterGroup, createSingleFilter } from '@fn-sphere/filter'
import type { Preset } from '../store/advancedFilter'
import type { FilterableQuest } from './schema'

function example(
  frequency: FilterableQuest['frequency'],
  category: FilterableQuest['category'],
) {
  return createFilterGroup({
    op: 'and',
    conditions: [
      createSingleFilter({
        path: ['frequency'],
        name: 'enumEquals',
        args: [frequency],
      }),
      createSingleFilter({
        path: ['category'],
        name: 'enumEquals',
        args: [category],
      }),
    ],
  })
}

export const defaultPresets: Preset[] = [
  {
    id: 'daily-sorties',
    nameKey: 'Daily sorties',
    rule: example('Daily', 'Sortie'),
  },
  {
    id: 'weekly-expeditions',
    nameKey: 'Weekly expeditions',
    rule: example('Weekly', 'Expedition'),
  },
  {
    id: 'monthly-arsenal',
    nameKey: 'Monthly arsenal',
    rule: example('Monthly', 'Arsenal'),
  },
]
