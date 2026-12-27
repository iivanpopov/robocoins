import LockSimpleBoldIcon from "~icons/solar/lock-keyhole-bold"

import type { AvailableAvatarRing, Avatar, AvatarRing } from "#/routes/-constants"

import { UserAvatar } from "../user-avatar"
import { VisualPicker } from "../visual-picker"
import { useEffectPicker } from "./hooks/use-effect-picker"

export interface EffectPickerProps {
  name: string
  avatar: Avatar
  value: AvatarRing
  persistedValue: AvatarRing
  onChange: (ring: AvailableAvatarRing) => void
  isDisabled?: boolean
}

export const EffectPicker = (props: EffectPickerProps) => {
  const picker = useEffectPicker(props)

  return (
    <VisualPicker.Grid label={picker.state.label} layout="effect">
      {picker.state.items.map((item) => (
        <VisualPicker.Tile
          key={item.id}
          label={item.label}
          layout="effect"
          isSelected={item.isSelected}
          isLocked={item.isLocked}
          isDisabled={props.isDisabled}
          onClick={() => picker.functions.handleSelect(item.id)}
          status={
            !!item.statusLabel && (
              <>
                {item.isLocked && <LockSimpleBoldIcon />}
                {item.statusLabel}
              </>
            )
          }
        >
          <UserAvatar name={props.name} avatar={props.avatar} avatarRing={item.id} size="lg" />
        </VisualPicker.Tile>
      ))}
    </VisualPicker.Grid>
  )
}
