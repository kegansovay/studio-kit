/**
 * Colour picker input with a preset list, adapted from `sanity-plugin-simpler-color-input` 4.1.0
 * (MIT, Copyright (c) 2026 Cosite LLC). Stores `{label, value}`, the same shape as the original, so
 * documents written by that plugin keep working.
 */
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import {SearchIcon} from '@sanity/icons/Search'
import {
  Box,
  Button,
  Card,
  Flex,
  Inline,
  Stack,
  Text,
  TextInput,
  useClickOutsideEvent,
} from '@sanity/ui'
import {Popover} from '@sanity/ui/popover'
import {
  type ColorResult,
  type HsvaColor,
  hslStringToHsva,
  rgbStringToHsva,
} from '@uiw/color-convert'
import {lazy, type ReactElement, Suspense, useRef, useState} from 'react'
import {
  type ObjectInputProps,
  type ObjectOptions,
  type SchemaType,
  type Rule,
  set,
  unset,
} from 'sanity'

// The picker is only needed once an editor opens it.
const ChromePicker = lazy(() => import('@uiw/react-color-chrome'))

/** @public */
export interface ColorValue {
  label: string
  value: string
  /** Set on the `textColor` and `highlightColor` annotation types */
  _type?: string
  /** Set on the `textColor` and `highlightColor` annotation types */
  _key?: string
}

/** @public */
export type ColorFormat = 'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla'

/** @public */
export interface ColorInputOptions extends Omit<ObjectOptions, 'columns'> {
  /** Per-field preset list. Falls back to the plugin's `defaultColorList`. */
  colorList?: ColorValue[]
  /** Per-field format. Falls back to the plugin's `defaultColorFormat`, then `hex`. */
  colorFormat?: ColorFormat
  defaultColorList?: ColorValue[]
  defaultColorFormat?: ColorFormat
  enableSearch?: boolean
  /** Show the colour value next to its label. Defaults to `true`. */
  showColorValue?: boolean
}

/** A preset whose value is `custom` opens the picker instead of setting a colour. */
const CUSTOM_VALUE = 'custom'

function isColorValue(value: unknown): value is ColorValue {
  return (
    typeof value === 'object' &&
    value !== null &&
    'value' in value &&
    typeof value.value === 'string'
  )
}

function isRule(value: unknown): value is Rule {
  return typeof value === 'object' && value !== null && 'isRequired' in value
}

function isColorInputOptions(options: unknown): options is ColorInputOptions {
  return typeof options === 'object' && options !== null
}

function optionsOf(schemaType: SchemaType | undefined): ColorInputOptions | undefined {
  const options: unknown = schemaType?.options
  return isColorInputOptions(options) ? options : undefined
}

function isRequiredField(schemaType: SchemaType): boolean {
  const {validation} = schemaType
  return Array.isArray(validation) && validation.some((rule) => isRule(rule) && rule.isRequired())
}

function formatColor(color: ColorResult, format: ColorFormat | undefined): string {
  switch (format) {
    case 'hexa':
      return color.hexa
    case 'rgb':
      return `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`
    case 'rgba':
      return `rgba(${color.rgba.r}, ${color.rgba.g}, ${color.rgba.b}, ${color.rgba.a.toFixed(2)})`
    case 'hsl':
      return `hsl(${color.hsl.h.toFixed(0)}, ${color.hsl.s.toFixed(0)}%, ${color.hsl.l.toFixed(0)}%)`
    case 'hsla':
      return `hsla(${color.hsla.h.toFixed(0)}, ${color.hsla.s.toFixed(0)}%, ${color.hsla.l.toFixed(0)}%, ${color.hsla.a.toFixed(2)})`
    default:
      return color.hex
  }
}

/** The picker reads hex strings directly, but needs rgb() and hsl() strings converted. */
function toPickerColor(value: string | undefined): string | HsvaColor {
  if (!value) return '#ffffff'
  if (value.startsWith('rgb')) return rgbStringToHsva(value)
  if (value.startsWith('hsl')) return hslStringToHsva(value)
  return value
}

/** @public */
export function ColorInput(props: ObjectInputProps): ReactElement {
  const {onChange} = props
  const value = isColorValue(props.value) ? props.value : undefined
  const {schemaType} = props
  const options = optionsOf(schemaType)
  // Plugin-level defaults are set on the base type the field extends
  const defaults = optionsOf(schemaType.type)

  const colorList = options?.colorList ?? defaults?.defaultColorList ?? []
  const colorFormat = options?.colorFormat ?? defaults?.defaultColorFormat
  const enableSearch = Boolean(options?.enableSearch ?? defaults?.enableSearch)
  const showColorValue = options?.showColorValue ?? defaults?.showColorValue ?? true
  const isRequired = isRequiredField(schemaType)

  const [listOpen, setListOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [search, setSearch] = useState('')

  const containerRef = useRef<HTMLDivElement | null>(null)
  const pickerRef = useRef<HTMLDivElement | null>(null)
  useClickOutsideEvent(
    (listOpen || pickerOpen) &&
      (() => {
        setListOpen(false)
        setPickerOpen(false)
        setSearch('')
      }),
    () => [containerRef.current, pickerRef.current],
  )

  const selectColor = (color: ColorValue) => {
    setListOpen(false)
    setSearch('')
    onChange(set({...value, label: color.label, value: color.value}))
  }

  const handlePickerChange = (color: ColorResult) => {
    onChange(set({...value, label: 'Custom', value: formatColor(color, colorFormat)}))
  }

  const handleClear = () => {
    // Annotations must keep `_type` and `_key`, or the Portable Text editor throws
    if (value?._key) onChange(set({_type: value._type, _key: value._key}))
    else onChange(unset())
  }

  const filteredColors = search
    ? colorList.filter((color) => color.label.toLowerCase().includes(search.toLowerCase()))
    : colorList

  return (
    <Box ref={containerRef}>
      <Popover
        ref={pickerRef}
        content={
          <Suspense fallback={<Box padding={3}>Loading…</Box>}>
            <ChromePicker
              color={toPickerColor(value?.value)}
              onChange={handlePickerChange}
              showAlpha={colorFormat?.endsWith('a') ?? false}
            />
          </Suspense>
        }
        open={pickerOpen}
        portal
      >
        <Flex>
          <Button
            mode="ghost"
            padding={2}
            style={{
              width: '100%',
              flexShrink: 1,
              overflow: 'hidden',
              ...(isRequired ? {} : {borderTopRightRadius: 0, borderBottomRightRadius: 0}),
            }}
            onClick={() =>
              colorList.length > 0 ? setListOpen((open) => !open) : setPickerOpen((open) => !open)
            }
          >
            <Flex justify="center" gap={4}>
              <Flex align="center" gap={1} overflow="hidden">
                <Box style={{flexShrink: 0}}>
                  <Card
                    style={{backgroundColor: value?.value || '#ffffff'}}
                    radius={2}
                    shadow={1}
                    padding={2}
                    margin={1}
                  />
                </Box>
                <Box style={showColorValue ? {flexShrink: 0} : undefined}>
                  <Text weight="semibold" textOverflow="ellipsis">
                    {value?.label || 'Select a color...'}
                  </Text>
                </Box>
                {showColorValue && value?.value && (
                  <Box>
                    <Text textOverflow="ellipsis">{value.value}</Text>
                  </Box>
                )}
              </Flex>
              <ChevronDownIcon style={{flexShrink: 0}} width={32} height={32} />
            </Flex>
          </Button>
          {!isRequired && (
            <Button
              mode="ghost"
              onClick={handleClear}
              style={{borderTopLeftRadius: 0, borderBottomLeftRadius: 0}}
            >
              <Inline gap={1}>
                <CloseIcon width={24} height={24} />
                <Text weight="semibold">Clear</Text>
              </Inline>
            </Button>
          )}
        </Flex>
      </Popover>

      {listOpen && (
        <Card radius={2} shadow={3} marginTop={1} overflow="hidden">
          {enableSearch && (
            <Box padding={3} style={{borderBottom: '1px solid var(--card-border-color)'}}>
              <TextInput
                icon={SearchIcon}
                radius={2}
                placeholder="Search"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                autoFocus
              />
            </Box>
          )}
          <Stack>
            {filteredColors.map((color) =>
              color.value === CUSTOM_VALUE ? (
                <Button
                  key={color.label}
                  radius={0}
                  mode="bleed"
                  onClick={() => {
                    setListOpen(false)
                    setPickerOpen(true)
                  }}
                >
                  <Text>{color.label}</Text>
                </Button>
              ) : (
                <Button
                  key={color.label}
                  radius={0}
                  mode="bleed"
                  onClick={() => selectColor(color)}
                >
                  <Inline gap={3}>
                    <Card
                      style={{backgroundColor: color.value, width: '16px', height: '16px'}}
                      radius={2}
                      shadow={1}
                    />
                    <Text>{color.label}</Text>
                  </Inline>
                </Button>
              ),
            )}
          </Stack>
        </Card>
      )}
    </Box>
  )
}
