import {
  Button,
  Classes,
  Dialog,
  DialogBody,
  DialogFooter,
  FormGroup,
  InputGroup,
  Text,
} from '@blueprintjs/core'
import {
  FilterBuilder,
  FilterSphereProvider,
  useFilterSphere,
} from '@fn-sphere/filter'
import React, { useState } from 'react'
import styled from 'styled-components'
import { usePluginTranslation } from '../poi/hooks'
import type { Preset } from '../store/advancedFilter'
import type { PresetResults } from './index'
import { filterableQuestSchema } from './schema'
import { blueprintTheme } from './theme'

export type PresetAction =
  | 'New preset'
  | 'Edit rules'
  | 'Rename'
  | 'Delete preset'

const Body = styled(DialogBody)`
  overflow-wrap: anywhere;
  .filter-sphere-single-filter-container {
    max-width: 100%;
    flex-wrap: wrap;
  }
  .${Classes.TEXT_MUTED} {
    margin-top: 10px;
  }
`

type Props = {
  action: PresetAction
  results: PresetResults
  onSave: (preset: Preset) => void
  onDelete: (id: string) => void
  onClose: () => void
}

export function PresetDialog({
  action,
  results,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const { t } = usePluginTranslation()
  const current = action === 'New preset' ? undefined : results.active
  const [name, setName] = useState(current?.name ?? '')
  const editing = action === 'Edit rules' || action === 'New preset'
  const deleting = action === 'Delete preset'
  const { context, filterRule, predicate, totalRuleCount, validRuleCount } =
    useFilterSphere({
      schema: filterableQuestSchema,
      defaultRule: current?.preset.rule,
      getLocaleText: (key) => t(key as Parameters<typeof t>[0]),
    })
  const trimmed = name.trim()
  const duplicate = results.items.some(
    (item) => item !== current && item.name === trimmed,
  )
  const validRule = validRuleCount > 0 && totalRuleCount === validRuleCount
  const canSave = !!trimmed && !duplicate && (!editing || validRule)
  const save = () => {
    if (!canSave) return
    if (current && trimmed === current.name) {
      onSave({ ...current.preset, rule: filterRule })
    } else {
      onSave({
        id: current?.preset.id ?? filterRule.id,
        name: trimmed,
        rule: filterRule,
      })
    }
  }
  return (
    <Dialog
      isOpen
      usePortal={false}
      onClose={onClose}
      title={t(action)}
      style={{ width: editing ? 540 : 360, maxWidth: '95%', maxHeight: '94%' }}
    >
      <Body>
        {deleting ? (
          t('Delete “{{name}}”?', { name: current?.name })
        ) : (
          <>
            <FormGroup
              label={t('Preset name')}
              labelFor="quest-preset-name"
              intent={duplicate ? 'danger' : 'none'}
              helperText={
                duplicate ? t('This name is already in use') : undefined
              }
            >
              <InputGroup
                id="quest-preset-name"
                autoFocus
                value={name}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    action === 'Rename' &&
                    e.key === 'Enter' &&
                    !e.nativeEvent.isComposing
                  )
                    save()
                }}
              />
            </FormGroup>
            {editing && (
              <>
                <FilterSphereProvider context={context} theme={blueprintTheme}>
                  <FilterBuilder />
                </FilterSphereProvider>
                <Text className={Classes.TEXT_MUTED} aria-live="polite">
                  {validRule
                    ? t('Matching quests', {
                        number: results.rows.filter(predicate).length,
                      })
                    : t('Complete the filter conditions')}
                </Text>
              </>
            )}
          </>
        )}
      </Body>
      <DialogFooter
        actions={
          <>
            <Button onClick={onClose}>{t('Cancel')}</Button>
            {deleting && current ? (
              <Button
                intent="danger"
                onClick={() => onDelete(current.preset.id)}
              >
                {t('Delete')}
              </Button>
            ) : (
              <Button intent="primary" onClick={save} disabled={!canSave}>
                {editing ? t('Save and apply') : t('Save')}
              </Button>
            )}
          </>
        }
      />
    </Dialog>
  )
}
