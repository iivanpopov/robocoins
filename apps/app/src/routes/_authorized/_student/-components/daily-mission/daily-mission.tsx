import { useTranslate } from "@kanjou/react"
import { Button, SectionHeader } from "@robocoins/ui"
import { Link } from "@tanstack/react-router"

import DangerCircleBoldDuotoneIcon from "~icons/solar/danger-circle-bold-duotone"
import FireBoldDuotoneIcon from "~icons/solar/fire-bold-duotone"

import { useGetDailyTaskDailyStudentIdDailyTaskGet } from "#/api/hooks/useGetDailyTaskDailyStudentIdDailyTaskGet"
import { useGetStudentStreakStudentStudentIdStreakGet } from "#/api/hooks/useGetStudentStreakStudentStudentIdStreakGet"
import { getStreakDays, isStreakActive } from "#/routes/_authorized/-lib/get-streak-days"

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
    {
      query: {
        retry: false,
        staleTime: 0,
        refetchOnMount: false,
        meta: { expectedErrorStatuses: [404] },
      },
    },
  )

  const handleRetryTask = () => {
    void taskQuery.refetch()
  }

  const isCompleted = !!taskQuery.data?.completed_at
  const isError = !isCompleted && taskQuery.isError
  const reward = taskQuery.data?.reward
  const streak = streakQuery.isError ? undefined : streakQuery.data
  const task = taskQuery.isError ? undefined : taskQuery.data
  const streakDays = getStreakDays(streak)
  const isStreakInactive = !isStreakActive(streak) || (!!task && !isCompleted)

  return (
    <section className={styles.mission} aria-labelledby="daily-mission-title">
      <SectionHeader.Root render={<div />}>
        <SectionHeader.Title id="daily-mission-title" pixelify>
          {t.rich("daily-mission.heading")}
        </SectionHeader.Title>
        {streakDays > 0 && (
          <SectionHeader.Action>
            <p className={styles.streak} data-inactive={isStreakInactive || undefined}>
              <span data-duotone className={styles.flame} aria-hidden="true">
                <FireBoldDuotoneIcon />
              </span>
              <strong>{t("daily-mission.streak", { count: streakDays })}</strong>
            </p>
          </SectionHeader.Action>
        )}
      </SectionHeader.Root>
      <MissionWeek task={task} streak={streak} isDisabled={isError} />
      <div className={styles.footer}>
        <div className={styles.status}>
          {reward !== undefined && (
            <p className={styles.reward}>
              <strong className={styles.rewardAmount}>
                {t("daily-mission.reward.amount", { count: reward })}
              </strong>
              <span className={styles.rewardUnit}>{t("coins.unit", { count: reward })}</span>
            </p>
          )}
          {!isCompleted && taskQuery.isPending && (
            <span className={styles.details}>{t("daily-mission.loading")}</span>
          )}
          {isError && (
            <span className={styles.error} role="alert">
              <span data-duotone className={styles.errorIcon} aria-hidden="true">
                <DangerCircleBoldDuotoneIcon />
              </span>
              {t("daily-mission.error")}
            </span>
          )}
          {isCompleted && <span className={styles.details}>{t("daily-mission.completed")}</span>}
        </div>
        {isError && (
          <Button
            type="button"
            size="sm"
            variant="light"
            disabled={taskQuery.isFetching}
            aria-busy={taskQuery.isFetching}
            onClick={handleRetryTask}
            className={styles.cta}
          >
            {t("error.retry")}
          </Button>
        )}
        {!isCompleted && !isError && (
          <Button
            render={<Link to="/daily-mission" />}
            nativeButton={false}
            size="sm"
            variant="secondary"
            className={styles.cta}
          >
            {t("daily-mission.start")}
          </Button>
        )}
      </div>
    </section>
  )
}
