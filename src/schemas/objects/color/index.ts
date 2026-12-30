import {BiFontColor, BiHighlight} from 'react-icons/bi'
import {defineField, definePlugin, defineType} from 'sanity'

import {HighlightColorAnnotation, TextColorAnnotation} from '../../../components/ColorAnnotation'
import {type ColorFormat, ColorInput, type ColorValue} from '../../../components/ColorInput'

// Same type names and fields as `sanity-plugin-simpler-color-input`, so existing data keeps working.
const colorFields = [
  defineField({name: 'label', type: 'string'}),
  defineField({name: 'value', type: 'string'}),
]

const simplerColor = defineType({
  title: 'Color',
  name: 'simplerColor',
  type: 'object',
  components: {input: ColorInput},
  fields: colorFields,
})

const textColor = defineType({
  title: 'Text color',
  name: 'textColor',
  type: 'object',
  icon: BiFontColor,
  components: {input: ColorInput, annotation: TextColorAnnotation},
  fields: colorFields,
})

const highlightColor = defineType({
  title: 'Highlight color',
  name: 'highlightColor',
  type: 'object',
  icon: BiHighlight,
  components: {input: ColorInput, annotation: HighlightColorAnnotation},
  fields: colorFields,
})

/** @public */
export interface ColorInputPluginOptions {
  /** Presets every colour field shows. Add `{label: 'Custom...', value: 'custom'}` to offer the picker. */
  defaultColorList?: ColorValue[]
  /** Format the picker writes. Defaults to `hex`. */
  defaultColorFormat?: ColorFormat
  /** Show a search box above the presets. Defaults to `false`. */
  enableSearch?: boolean
  /** Show the colour value next to its label. Defaults to `true`. */
  showColorValue?: boolean
}

/**
 * Adds the `simplerColor` field type and the `textColor` / `highlightColor` Portable Text
 * annotations. A drop-in replacement for `sanity-plugin-simpler-color-input`.
 *
 * @public
 */
export const colorInput = definePlugin<ColorInputPluginOptions | void>((options) => ({
  name: 'studio-kit-color-input',
  schema: {
    types: [
      {...simplerColor, options: options ?? undefined},
      {...textColor, options: options ?? undefined},
      {...highlightColor, options: options ?? undefined},
    ],
  },
}))
