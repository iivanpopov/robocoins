import type { AvatarProps } from "@robocoins/ui"
import { Avatar } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"

import StarFourBoldIcon from "~icons/solar/stars-bold"

import { AVATARS } from "#/routes/-constants"
import { isAvatarRing } from "#/routes/-lib/avatar-ring"
import { getAvatarUrl } from "#/routes/-lib/get-image-url"
import { getInitial } from "#/routes/-lib/get-initial"

import { FLAME_PATH } from "./constants"

import styles from "./user-avatar.module.css"

export interface UserAvatarProps {
  name: string
  avatar?: string | null
  avatarRing?: string | null
  size?: AvatarProps["size"]
  className?: string
}

export const UserAvatar = ({ avatar, avatarRing, size, className, name }: UserAvatarProps) => {
  const knownAvatar = AVATARS.find((candidate) => candidate === avatar) ?? AVATARS[0]
  const ring = isAvatarRing(avatarRing) ? avatarRing : "none"

  return (
    <Avatar.Root
      size={size ?? "md"}
      className={cn(styles.avatar, className)}
      data-avatar-ring={ring}
    >
      {!!knownAvatar && <Avatar.Image src={getAvatarUrl(knownAvatar)} alt="" aria-hidden="true" />}
      <Avatar.Fallback role="img" aria-label={name}>
        {getInitial(name)}
      </Avatar.Fallback>
      {ring !== "none" && (
        <span className={styles.effect} aria-hidden="true">
          {ring === "outline" && (
            <span className={styles.fire} data-effect-part="flame">
              <svg
                className={styles.flameShape}
                viewBox="0 0 100 120"
                preserveAspectRatio="xMidYMax meet"
              >
                <path className={styles.flameOuter} d={FLAME_PATH} />
                <path
                  className={styles.flameInner}
                  d={FLAME_PATH}
                  transform="translate(50 118) scale(0.82) translate(-50 -118)"
                />
              </svg>
            </span>
          )}
          {ring === "double" && (
            <span className={styles.aurora} data-effect-part="aurora">
              <span className={cn(styles.auroraBand, styles.bandTop)} />
              <span className={cn(styles.auroraBand, styles.bandBottom)} />
            </span>
          )}
          {ring === "star" && (
            <>
              <StarFourBoldIcon className={styles.starTop} />
              <StarFourBoldIcon className={styles.starRight} />
              <StarFourBoldIcon className={styles.starBottom} />
              <StarFourBoldIcon className={styles.starLeft} />
            </>
          )}
        </span>
      )}
    </Avatar.Root>
  )
}
