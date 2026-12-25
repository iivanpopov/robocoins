import type { ComponentProps } from "react"
import { useTranslate } from "@kanjou/react"

import CoinBoldIcon from "~icons/ph/coin-bold"

import type { CardContentProps, CardRowProps } from "#/components/ui"
import { Card } from "#/components/ui"
import { cn } from "#/lib/cn"

import type { UserAvatarProps } from "../user-avatar"
import { UserAvatar } from "../user-avatar"

import styles from "./user-card.module.css"

export interface UserCardRootProps extends CardRowProps {
  isSelected?: boolean
}

const Root = ({ isSelected, className, render, ...props }: UserCardRootProps) => (
  <Card.Root data-selected={isSelected || undefined} className={className}>
    <Card.Row render={render} {...props} />
  </Card.Root>
)

const Avatar = ({ size = "lg", ...props }: UserAvatarProps) => (
  <Card.Media>
    <UserAvatar {...props} size={size} />
  </Card.Media>
)

export interface UserCardContentProps extends CardContentProps {}

export interface UserCardBalanceProps extends ComponentProps<"span"> {
  value: number
}

const Balance = ({ value, className, ...props }: UserCardBalanceProps) => {
  const t = useTranslate()

  return (
    <span
      {...props}
      className={cn(styles.balance, className)}
      aria-label={`${t("coins.amount", { count: value })} ${t("coins.unit", { count: value })}`}
    >
      <CoinBoldIcon className={styles.balanceIcon} />
      <span aria-hidden="true">{t("coins.amount", { count: value })}</span>
    </span>
  )
}

export const UserCard = {
  Root,
  Avatar,
  Content: Card.Content,
  Name: Card.Title,
  Description: Card.Description,
  Meta: Card.Meta,
  Balance,
  Indicator: Card.Indicator,
}
