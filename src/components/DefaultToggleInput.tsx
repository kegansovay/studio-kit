import {Box, Flex, Switch, Text} from '@sanity/ui'
import {Tooltip} from '@sanity/ui/tooltip'
import React, {createContext, useCallback, useContext, useMemo} from 'react'
import {type ArrayOfObjectsInputProps, type ObjectItemProps, PatchEvent, set} from 'sanity'

export interface SelectOption {
  _key: string
  optionDefault?: boolean
  optionValue?: string
}

function isSelectOption(value: unknown): value is SelectOption {
  return (
    typeof value === 'object' && value !== null && '_key' in value && typeof value._key === 'string'
  )
}

interface DefaultToggleContextValue {
  items: SelectOption[]
  onChange: ArrayOfObjectsInputProps['onChange']
}

// Item components get no `onChange`, so the array input shares its own with the items below it.
// Patches sent through it are relative to the array.
const DefaultToggleContext = createContext<DefaultToggleContextValue | null>(null)

export function DefaultToggleArrayInput(props: ArrayOfObjectsInputProps): React.ReactElement {
  const {value, onChange} = props
  const contextValue = useMemo<DefaultToggleContextValue>(
    () => ({
      items: Array.isArray(value) ? value.filter(isSelectOption) : [],
      onChange,
    }),
    [value, onChange],
  )

  return (
    <DefaultToggleContext.Provider value={contextValue}>
      {props.renderDefault(props)}
    </DefaultToggleContext.Provider>
  )
}

export function DefaultToggleItem(props: ObjectItemProps<SelectOption>): React.ReactElement {
  const {value} = props
  const context = useContext(DefaultToggleContext)

  const handleClick = useCallback(() => {
    if (!context || !value?._key) return
    const nextValue = !value.optionDefault
    const otherDefaultKeys = context.items
      .filter((item) => item._key !== value._key && item.optionDefault)
      .map((item) => item._key)

    context.onChange(
      PatchEvent.from([
        // Update this item
        set(nextValue, [{_key: value._key}, 'optionDefault']),
        // Only one item can be the default, so unset the others
        ...otherDefaultKeys.map((key) => set(false, [{_key: key}, 'optionDefault'])),
      ]),
    )
  }, [context, value])

  return (
    <Flex gap={3} paddingRight={2} align="center">
      <Box flex={1}>{props.renderDefault(props)}</Box>
      <Tooltip
        content={
          <Box padding={2}>
            <Text muted size={1}>
              Set as default option
            </Text>
          </Box>
        }
        fallbackPlacements={['right', 'left']}
        placement="top"
        portal
      >
        <Switch checked={value?.optionDefault} disabled={!context} onClick={handleClick} />
      </Tooltip>
    </Flex>
  )
}
