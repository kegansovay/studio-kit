import type {ReactElement} from 'react'
import type {BlockAnnotationProps} from 'sanity'
import {styled} from 'styled-components'

function colorOf(value: BlockAnnotationProps['value']): string {
  const color: unknown = value?.['value']
  return typeof color === 'string' ? color : ''
}

const TextColorSpan = styled.span<{$color: string}>`
  & > span {
    background-color: inherit;
    border-bottom: unset;
    color: ${({$color}) => $color};
  }
`

const HighlightColorSpan = styled.span<{$color: string}>`
  & > span {
    background-color: ${({$color}) => $color};
    border-bottom: unset;
    color: inherit;
  }
`

/** Shows `textColor` annotations in the Portable Text editor in their colour */
export function TextColorAnnotation(props: BlockAnnotationProps): ReactElement {
  return <TextColorSpan $color={colorOf(props.value)}>{props.renderDefault(props)}</TextColorSpan>
}

/** Shows `highlightColor` annotations in the Portable Text editor with their background */
export function HighlightColorAnnotation(props: BlockAnnotationProps): ReactElement {
  return (
    <HighlightColorSpan $color={colorOf(props.value)}>
      {props.renderDefault(props)}
    </HighlightColorSpan>
  )
}
