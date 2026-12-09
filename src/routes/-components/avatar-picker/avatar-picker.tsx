import type { Avatar } from '#/routes/-constants/constants'

import { UserAvatar } from '../user-avatar'
import { VisualPicker } from '../visual-picker'
import { useAvatarPicker } from './hooks/use-avatar-picker'

export interface AvatarPickerProps {
  value: Avatar
  onChange: (avatar: Avatar) => void
  name: string
  isDisabled?: boolean
}

export const AvatarPicker = (props: AvatarPickerProps) => {
  const picker = useAvatarPicker(props)

  return (
    <VisualPicker.Grid label={picker.state.label} layout="avatar">
      {picker.state.items.map((item) => (
        <VisualPicker.Tile
          key={item.avatar}
          label={item.label}
          layout="avatar"
          isSelected={item.isSelected}
          isDisabled={props.isDisabled}
          onClick={() => picker.functions.handleSelect(item.avatar)}
        >
          <UserAvatar name={props.name} avatar={item.avatar} size="lg" />
        </VisualPicker.Tile>
      ))}
    </VisualPicker.Grid>
  )
}
