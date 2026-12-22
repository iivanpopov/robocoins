import { useTranslate } from "@kanjou/react"

import FlameFillIcon from "~icons/ph/flame-fill"

import { useGetDailyTaskDailyStudentIdDailyTaskGet } from "#/api/hooks/useGetDailyTaskDailyStudentIdDailyTaskGet"
import { useGetStudentStreakStudentStudentIdStreakGet } from "#/api/hooks/useGetStudentStreakStudentStudentIdStreakGet"
import { getStreakDays } from "#/routes/_authorized/-lib/get-streak-days"

import { MissionWeek } from "./components/mission-week"

import styles from "./daily-mission.module.css"

interface DailyMissionProps {
  studentId: number
}

export const DailyMission = ({ studentId }: DailyMissionProps) => {
  const t = useTranslate()
  const taskQuery = useGetDailyTaskDailyStudentIdDailyTaskGet(
    { path: { student_id: studentId } },
    { query: { retry: false, staleTime: 0, refetchOnMount: false } },
  )
  const streakQuery = useGetStudentStreakStudentStudentIdStreakGet(
    { path: { student_id: studentId } },
    { query: { retry: false, staleTime: 0, refetchOnMount: false } },
  )

  const isCompleted = !!taskQuery.data?.completed_at
  const reward = taskQuery.data?.reward
  const streak = !streakQuery.isError ? streakQuery.data : undefined
  const task = !taskQuery.isError ? taskQuery.data : undefined
  const streakDays = Math.max(getStreakDays(streak), isCompleted ? 1 : 0)
  const isStreakInactive = !!(task && !isCompleted)

  return (
    <section className={styles.mission} aria-labelledby="daily-mission-title">
      <div className={styles.content}>
        <div className={styles.heading}>
          <h2 id="daily-mission-title" className={styles.title}>
            {t("daily-mission.title")}
          </h2>
          {!!(streak || isCompleted) && (
            <p className={styles.streak} data-inactive={isStreakInactive}>
              <FlameFillIcon />
              <strong>{t("daily-mission.streak", { count: streakDays })}</strong>
            </p>
          )}
        </div>
        {reward !== undefined && (
          <p className={styles.reward} data-inactive={!isCompleted}>
            <strong className={styles.rewardAmount}>
              {t("daily-mission.reward.amount", { count: reward })}
            </strong>
            <span className={styles.rewardUnit}>{t("coins.unit", { count: reward })}</span>
          </p>
        )}
        {!isCompleted && taskQuery.isPending && (
          <span className={styles.details}>{t("daily-mission.loading")}</span>
        )}
        {!isCompleted && taskQuery.isError && (
          <span className={styles.details}>{t("daily-mission.error")}</span>
        )}
      </div>
      <MissionWeek task={task} streak={streak} />
    </section>
  )
}
