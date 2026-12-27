import { useTranslate } from "@kanjou/react"
import { Mascot } from "@robocoins/ui"
import { Link } from "@tanstack/react-router"

import CheckBoldIcon from "~icons/solar/check-bold"
import GiftBoldDuotoneIcon from "~icons/solar/gift-bold-duotone"

import type { DailyTaskResponse, StreakResponse } from "#/api/types"
import { WEEKDAYS } from "#/routes/-constants"
import { getMissionWeek } from "#/routes/_authorized/-lib/get-mission-week"

import styles from "../../daily-mission.module.css"

const QUEST_PATH =
  "M 25 14 C 50 14, 50 32, 75 32 C 100 32, 100 14, 125 14 C 150 14, 150 32, 175 32 C 200 32, 200 14, 225 14 C 250 14, 250 32, 275 32 C 300 32, 300 14, 325 14"

interface MissionWeekProps {
  task?: DailyTaskResponse
  streak?: StreakResponse
  isDisabled?: boolean
}

export const MissionWeek = ({ task, streak, isDisabled = false }: MissionWeekProps) => {
  const t = useTranslate()

  const week = getMissionWeek(task, streak)
  const weekday = week.weekday
  const isCompleted = !!task?.completed_at
  const reward = task?.reward

  let lastLitIndex = -1
  for (let i = 0; i < WEEKDAYS.length; i += 1) {
    if (week.completedDays[i] || i === weekday) lastLitIndex = i
  }
  const progressPercent =
    lastLitIndex <= 0 ? 0 : Math.min(100, Math.round((lastLitIndex / 6) * 100))
  const mascotIndex = weekday === undefined ? 0 : Math.min(6, weekday + (isCompleted ? 1 : 0))

  return (
    <div className={styles.week}>
      <div className={styles.track}>
        <svg
          className={styles.path}
          viewBox="0 0 350 48"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            pathLength="100"
            d={QUEST_PATH}
            vectorEffect="non-scaling-stroke"
            className={styles.pathBase}
          />
          <path
            pathLength="100"
            d={QUEST_PATH}
            vectorEffect="non-scaling-stroke"
            className={styles.pathFill}
            strokeDasharray="100"
            strokeDashoffset={100 - progressPercent}
          />
        </svg>
        <ol className={styles.nodes} aria-label={t("daily-mission.constellation.label")}>
          {WEEKDAYS.map((day, i) => {
            const isChest = i === 6
            const isToday = i === weekday
            const isDone = !!week.completedDays[i]
            const hasMascot = i === mascotIndex
            let nodeState = "future"
            if (isChest && isDone) nodeState = "chest-done"
            else if (isChest) nodeState = "chest"
            else if (isDone) nodeState = "done"
            else if (isToday) nodeState = "today"

            return (
              <li
                key={day}
                aria-current={isToday ? "date" : undefined}
                className={styles.node}
                data-even={i % 2 === 1 || undefined}
              >
                <span className={styles.circle} data-state={nodeState}>
                  {hasMascot && (
                    <Mascot
                      mood={isCompleted ? "happy" : "idle"}
                      size="sm"
                      isBare
                      className={styles.runner}
                    />
                  )}
                  {isChest && (
                    <span data-duotone className={styles.gift} aria-hidden="true">
                      <GiftBoldDuotoneIcon />
                    </span>
                  )}
                  {!isChest && isDone && <CheckBoldIcon className={styles.check} />}
                  {!isChest && !isDone && isToday && reward !== undefined && (
                    <span className={styles.rewardBadge}>
                      {t("daily-mission.reward.amount", { count: reward })}
                    </span>
                  )}
                </span>
                <span className={styles.dayText} data-today={isToday || undefined}>
                  {t(day)}
                </span>
                <span className={styles.dayLabel}>
                  {isToday && t("daily-mission.day.today")}
                  {isDone && t("daily-mission.day.completed")}
                  {isToday && !isCompleted && t("daily-mission.day.pending")}
                  {!isToday && !isDone && t("daily-mission.day.unlit")}
                </span>
              </li>
            )
          })}
        </ol>
        {!isDisabled && (
          <Link
            to="/daily-mission"
            className={styles.trackLink}
            aria-label={t("daily-mission.start.label")}
          />
        )}
      </div>
      {!isCompleted && !isDisabled && (
        <p className={styles.hint}>{t("daily-mission.stars.hint")}</p>
      )}
    </div>
  )
}
