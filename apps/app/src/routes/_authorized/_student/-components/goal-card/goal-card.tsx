import type { ReactNode } from "react"
import { useTranslate } from "@kanjou/react"
import { Button, Card, Progress, SectionHeader } from "@robocoins/ui"

import AltArrowRightBoldIcon from "~icons/solar/alt-arrow-right-linear"
import ArrowRightBoldIcon from "~icons/solar/arrow-right-linear"
import StarCircleBoldDuotoneIcon from "~icons/solar/star-circle-bold-duotone"

import type { RewardResponse } from "#/api/types"

import styles from "./goal-card.module.css"

export interface GoalCardProps {
  goal: RewardResponse | null
  balance: number
  remainingBalance: number
  progressPercent: number
  isCompleted: boolean
  onOpenShop: () => void
}

interface GoalCardRootProps {
  children: ReactNode
}

const Root = ({ children }: GoalCardRootProps) => (
  <Card.Root render={<article />} className={styles.root}>
    {children}
  </Card.Root>
)

const Content = (props: GoalCardProps) => {
  const t = useTranslate()

  if (!props.goal) {
    return (
      <div className={styles.content}>
        <h2 className={styles.title}>{t("profile.goal.none")}</h2>
        <p className={styles.remaining}>{t("profile.goal.shop")}</p>
        <Button className={styles.action} variant="secondary" onClick={props.onOpenShop}>
          {t("profile.goal.choose")}
          <ArrowRightBoldIcon />
        </Button>
      </div>
    )
  }

  const progress = Math.min(100, Math.max(0, props.progressPercent))
  const progressTone = props.isCompleted ? "success" : "brand"

  return (
    <div className={styles.content}>
      <div className={styles.heading}>
        <h2 className={styles.title}>{props.goal.name}</h2>
        <SectionHeader.Link onClick={props.onOpenShop}>
          {t("profile.goal.change")}
          <AltArrowRightBoldIcon />
        </SectionHeader.Link>
      </div>
      <p className={styles.saved}>
        <strong>
          {t("profile.goal.progress", { saved: props.balance, price: props.goal.price })}
        </strong>
        <span data-duotone className={styles.coin} aria-hidden="true">
          <StarCircleBoldDuotoneIcon />
        </span>
      </p>
      <Progress
        className={styles.track}
        max={100}
        value={Math.round(progress)}
        tone={progressTone}
        aria-label={props.goal.name}
      />
      {!props.isCompleted && (
        <p className={styles.remaining}>
          {t("profile.goal.remaining", { count: props.remainingBalance })}
        </p>
      )}
      {props.isCompleted && <p className={styles.remaining}>{t("profile.goal.completed")}</p>}
    </div>
  )
}

export const GoalCard = { Root, Content }
