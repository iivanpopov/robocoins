import type { ComponentProps } from 'react'

import { useRender } from '@base-ui/react/use-render'
import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import CaretRightBoldIcon from '~icons/ph/caret-right-bold'

import { useGetStudentAchievementProgressStudentStudentIdAchievementsGet } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { useGetStudentEarnedAchievementsStudentStudentIdEarnedAchievementsGet } from '#/api/hooks/useGetStudentEarnedAchievementsStudentStudentIdEarnedAchievementsGet'
import { Button, Loader, Progress, SectionHeader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components/inline-error'
import { AchievementArtwork } from '#/routes/_authorized/-components/achievements'
import { clampAchievementProgress } from '#/routes/_authorized/-lib/clamp-achievement-progress'
import {
  findNearestUnearnedAchievement,
  sortAchievementsByThreshold,
  sortAchievementsForShowcase,
} from '#/routes/_authorized/-lib/sort-achievements-by-threshold'

import styles from './achievements-preview.module.css'

export interface AchievementsPreviewRootProps extends useRender.ComponentProps<'section'> {
  variant?: 'preview' | 'profile'
}

export interface AchievementsPreviewContentProps {
  studentId: number
  limit?: number
}

const Root = ({ variant, className, render, ...props }: AchievementsPreviewRootProps) => {
  return useRender({
    defaultTagName: 'section',
    render,
    props: {
      'data-variant': variant,
      ...props,
      className: cn(styles.preview, className),
    },
  })
}

const Header = (props: ComponentProps<'div'>) => {
  return (
    <SectionHeader.Root
      render={<div />}
      {...props}
      className={cn(styles.heading, props.className)}
    />
  )
}

const Title = (props: ComponentProps<'h2'>) => {
  return <SectionHeader.Title {...props} className={cn(styles.title, props.className)} />
}

const AllLink = () => {
  const t = useTranslate()

  return (
    <Button
      variant="link"
      className={styles.allButton}
      nativeButton={false}
      render={<Link to="/achievements" />}
    >
      {t('achievements.preview.all')}
      <CaretRightBoldIcon />
    </Button>
  )
}

const Content = ({
  studentId,
  layout,
  limit,
}: AchievementsPreviewContentProps & { layout: 'preview' | 'collection' }) => {
  const t = useTranslate()

  const achievementsQuery = useGetStudentAchievementProgressStudentStudentIdAchievementsGet(
    { path: { student_id: studentId } },
    { query: { retry: false } },
  )

  const handleRetry = () => {
    void achievementsQuery.refetch()
  }

  const achievements = sortAchievementsForShowcase(achievementsQuery.data?.achievements ?? [])
  const earnedAchievements = achievements.filter((achievement) => achievement.earned)
  const nextAchievement = findNearestUnearnedAchievement(achievements)
  const nextProgress = nextAchievement
    ? clampAchievementProgress(nextAchievement.progress_percent)
    : 0
  const visibleAchievements =
    layout === 'collection' ? achievements : earnedAchievements.slice(0, limit)

  return (
    <>
      {achievementsQuery.isPending && (
        <Loader grow role="status" aria-label={t('achievements.loading')} />
      )}

      {achievementsQuery.isError && (
        <InlineError onRetry={handleRetry} isRetrying={achievementsQuery.isFetching}>
          {t('achievements.error')}
        </InlineError>
      )}

      {achievementsQuery.isSuccess && !achievements.length && (
        <p className={styles.empty}>{t('achievements.empty')}</p>
      )}

      {achievementsQuery.isSuccess && !!achievements.length && (
        <>
          <p className={styles.summary}>
            {t('achievements.earned-count', {
              earned: earnedAchievements.length,
              total: achievements.length,
            })}
          </p>

          {!!visibleAchievements.length && (
            <ul className={styles.earned}>
              {visibleAchievements.map((achievement) => (
                <li
                  key={achievement.id}
                  className={styles.badge}
                  data-isEarned={achievement.earned}
                  title={achievement.description}
                >
                  <AchievementArtwork
                    requiredCoins={achievement.required_coins}
                    isEarned={achievement.earned}
                    size="md"
                  />
                  <span className={styles.badgeName}>{achievement.name}</span>
                  <span className={styles.badgeStatus}>
                    {achievement.earned && t('achievements.earned')}
                    {!achievement.earned && t('achievements.locked')}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {!earnedAchievements.length && layout === 'preview' && !!nextAchievement && (
            <div className={styles.next}>
              <AchievementArtwork
                requiredCoins={nextAchievement.required_coins}
                isEarned={false}
                size="md"
              />
              <div className={styles.nextBody}>
                <div className={styles.nextHeader}>
                  <span className={styles.nextName}>{nextAchievement.name}</span>
                  <span className={styles.nextPercent}>
                    {t('achievements.progress', { percent: nextProgress })}
                  </span>
                </div>
                <Progress
                  max={100}
                  value={nextProgress}
                  aria-label={t('achievements.progress.label', { percent: nextProgress })}
                />
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}

const Preview = ({ studentId, limit }: AchievementsPreviewContentProps) => {
  return <Content studentId={studentId} limit={limit} layout="preview" />
}

const Collection = ({ studentId }: Pick<AchievementsPreviewContentProps, 'studentId'>) => {
  return <Content studentId={studentId} layout="collection" />
}

const Earned = ({ studentId }: Pick<AchievementsPreviewContentProps, 'studentId'>) => {
  const t = useTranslate()

  const earnedQuery = useGetStudentEarnedAchievementsStudentStudentIdEarnedAchievementsGet(
    { path: { student_id: studentId } },
    { query: { retry: false } },
  )

  const handleRetry = () => {
    void earnedQuery.refetch()
  }

  const achievements = sortAchievementsByThreshold(earnedQuery.data ?? [])

  return (
    <>
      {earnedQuery.isPending && (
        <Loader grow role="status" aria-label={t('achievements.loading')} />
      )}

      {earnedQuery.isError && (
        <InlineError onRetry={handleRetry} isRetrying={earnedQuery.isFetching}>
          {t('achievements.error')}
        </InlineError>
      )}

      {earnedQuery.isSuccess && !achievements.length && (
        <p className={styles.empty}>{t('achievements.earned.empty')}</p>
      )}

      {earnedQuery.isSuccess && !!achievements.length && (
        <ul className={styles.earned}>
          {achievements.map((achievement) => (
            <li
              key={achievement.id}
              className={styles.badge}
              data-earned="true"
              title={achievement.description}
            >
              <AchievementArtwork requiredCoins={achievement.required_coins} isEarned size="md" />
              <span className={styles.badgeName}>{achievement.name}</span>
              <span className={styles.badgeStatus}>{t('achievements.earned')}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export const AchievementsPreview = { Root, Header, Title, AllLink, Preview, Collection, Earned }
