import {
  Button,
  Classes,
  Icon,
  Menu,
  MenuDivider,
  MenuItem,
  Popover,
  Tag,
} from '@blueprintjs/core'
import React, { useState } from 'react'
import styled from 'styled-components'
import { usePluginTranslation } from '../poi/hooks'
import { useStore } from '../store'
import { deletePreset, savePreset } from '../store/advancedFilter'
import type { PresetResults } from './index'
import { PresetDialog, type PresetAction } from './presetDialog'

const Presets = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 40vh;
  overflow-y: auto;
  padding: 2px;
  margin: -2px;
`
const Count = styled.span`
  display: inline-block;
  min-width: 16px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  font-size: 0.88em;
  opacity: 0.8;
`
const More = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: 16px;
  margin-block: -2px;

  button.${Classes.BUTTON}.${Classes.MINIMAL} {
    border-radius: 50%;
    color: inherit;
    transition: background-color 120ms ease;

    &:hover,
    &:focus-visible,
    &[aria-expanded='true'] {
      background-color: rgba(0, 0, 0, 0.22);
    }
  }
`

function PresetMenu({
  name,
  open,
}: {
  name: string
  open: (action: PresetAction) => void
}) {
  const { t } = usePluginTranslation()
  const title = t('Manage preset {{name}}', { name })
  // Tag handles Enter and Space even when it is not interactive.
  return (
    <More
      onKeyDown={(e: React.KeyboardEvent) => e.stopPropagation()}
      onKeyUp={(e: React.KeyboardEvent) => e.stopPropagation()}
    >
      <Popover
        minimal
        placement="bottom-end"
        modifiers={{ offset: { enabled: true, options: { offset: [0, 7] } } }}
        content={
          <Menu style={{ minWidth: 150 }}>
            <MenuItem
              icon="edit"
              text={t('Edit rules')}
              onClick={() => open('Edit rules')}
            />
            <MenuItem
              icon="annotation"
              text={t('Rename')}
              onClick={() => open('Rename')}
            />
            <MenuDivider />
            <MenuItem
              icon="trash"
              intent="danger"
              text={t('Delete preset')}
              onClick={() => open('Delete preset')}
            />
          </Menu>
        }
      >
        <Button
          minimal
          small
          icon={<Icon icon="more" size={14} style={{ color: 'inherit' }} />}
          title={title}
          aria-label={title}
        />
      </Popover>
    </More>
  )
}

export function PresetCollection({ results }: { results: PresetResults }) {
  const { t } = usePluginTranslation()
  const { store, updateStore } = useStore()
  const [action, open] = useState<PresetAction>()
  const { active, items, rows } = results
  // poi supplies Blueprint at runtime. Early v5 Tags only support rightIcon.
  const add = t('New preset')
  return (
    <>
      <Presets>
        <Tag
          round
          large
          interactive
          minimal={!!active}
          intent={!active ? 'primary' : 'none'}
          role="button"
          aria-pressed={!active}
          onClick={() => updateStore({ activePresetId: null })}
          rightIcon={<Count>{rows.length}</Count>}
        >
          {t('All')}
        </Tag>
        {items.map((item) => {
          const selected = item === active
          return (
            <Tag
              key={item.preset.id}
              round
              large
              interactive={!selected}
              minimal={!selected}
              intent={selected ? 'primary' : 'none'}
              title={item.summary}
              role={selected ? 'group' : 'button'}
              aria-current={selected || undefined}
              onClick={
                selected
                  ? undefined
                  : () => updateStore({ activePresetId: item.preset.id })
              }
              rightIcon={
                selected ? (
                  <PresetMenu name={item.name} open={open} />
                ) : (
                  <Count>{item.matches.length}</Count>
                )
              }
            >
              {item.name}
            </Tag>
          )
        })}
        <Tag
          round
          large
          interactive
          minimal
          role="button"
          aria-label={add}
          title={add}
          icon="plus"
          onClick={() => open('New preset')}
        />
      </Presets>
      {action && (active || action === 'New preset') && (
        <PresetDialog
          action={action}
          results={results}
          onClose={() => open(undefined)}
          onSave={(preset) => {
            updateStore(savePreset(store, preset))
            open(undefined)
          }}
          onDelete={(id) => {
            updateStore(deletePreset(store, id))
            open(undefined)
          }}
        />
      )}
    </>
  )
}
