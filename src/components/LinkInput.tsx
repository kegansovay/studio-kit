import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Flex, Stack, Text} from '@sanity/ui'
import type {ReactElement} from 'react'
import type {FieldMember, ObjectInputProps, ObjectMember} from 'sanity'
import {styled} from 'styled-components'

const FullWidthStack = styled(Stack)`
  width: 100%;
`

/** Fields that hold the link destination. Only the one matching `type` is visible at a time. */
const DESTINATION_FIELDS = new Set(['internalLink', 'path', 'url', 'email', 'phone'])

function isFieldMember(member: ObjectMember): member is FieldMember {
  return member.kind === 'field'
}

/** Drops a member's label so its input can sit inline next to another one */
function withoutTitle(member: FieldMember): FieldMember {
  return {
    ...member,
    field: {...member.field, schemaType: {...member.field.schemaType, title: undefined}},
  }
}

/**
 * Custom input component for the `link` and `linkOnly` objects.
 * Renders the type and destination fields next to each other, with the destination's description
 * and validation errors below them. `text` (on `link` only) and the other fields render as usual.
 */
export function LinkInput(props: ObjectInputProps): ReactElement {
  const {members} = props

  // Sanity 7 made the member components internal. Render subsets of members through the public
  // `renderDefault` instead, so presence, validation and focus keep working as usual.
  const renderMembers = (subset: ObjectMember[]) =>
    props.renderDefault({...props, groups: [], members: subset})

  const fieldMembers = members.filter(isFieldMember)
  const textMember = fieldMembers.find((member) => member.name === 'text')
  const typeMember = fieldMembers.find((member) => member.name === 'type')
  const destinationMember = fieldMembers.find((member) => DESTINATION_FIELDS.has(member.name))
  const otherMembers = members.filter(
    (member) => member !== textMember && member !== typeMember && member !== destinationMember,
  )

  const validation = destinationMember?.field.validation ?? []
  const description = destinationMember?.field.schemaType.description

  return (
    <Stack gap={4}>
      {textMember && renderMembers([textMember])}

      <Stack gap={3}>
        <Text as="label" weight="medium" size={1}>
          Link
        </Text>

        <Flex gap={2} align="center">
          {typeMember && <Box>{renderMembers([withoutTitle(typeMember)])}</Box>}

          {destinationMember && (
            <FullWidthStack gap={2}>
              {renderMembers([withoutTitle(destinationMember)])}
            </FullWidthStack>
          )}
        </Flex>

        {description && (
          <Text muted size={1}>
            {description}
          </Text>
        )}

        {validation.map((item) => (
          <Flex key={`${item.level}-${item.message}`} gap={2} align="center">
            <Text size={1}>
              {item.level === 'error' ? <ErrorOutlineIcon /> : <WarningOutlineIcon />}
            </Text>
            <Text size={1} muted>
              {item.message}
            </Text>
          </Flex>
        ))}
      </Stack>

      {otherMembers.length > 0 && renderMembers(otherMembers)}
    </Stack>
  )
}
