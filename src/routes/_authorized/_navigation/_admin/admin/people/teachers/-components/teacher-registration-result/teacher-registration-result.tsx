import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import CheckBoldIcon from '~icons/ph/check-bold'
import CopyBoldIcon from '~icons/ph/copy-bold'

import type { TeacherRegistrationResponse } from '#/api/types'

import { Button, IconButton } from '#/components/ui'
import { Page } from '#/routes/-components/page'

import styles from './teacher-registration-result.module.css'

export interface TeacherRegistrationResultProps {
  result: TeacherRegistrationResponse
  isCopied: boolean
  onCopy: () => void
  onRegisterAnother: () => void
}

export const TeacherRegistrationResult = ({
  isCopied,
  result,
  onCopy,
  onRegisterAnother,
}: TeacherRegistrationResultProps) => {
  const t = useTranslate()

  let copyLabel = t('admin.teachers.result.copy')
  if (isCopied) copyLabel = t('access.code.copied')

  return (
    <Page.Root className={styles.page}>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/people/teachers" />}
          title={t('admin.teachers.result.list')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.teachers.result.title')}</Page.Title>
          <Page.Description className={styles.name}>{result.name}</Page.Description>
        </Page.Heading>
      </Page.Header>

      <div className={styles.credentials}>
        <span className={styles.label}>{t('access.code.label')}</span>
        <div className={styles.codeRow}>
          <code className={styles.code}>{result.access_code}</code>
          <IconButton
            type="button"
            variant="ghost"
            onClick={onCopy}
            aria-label={copyLabel}
            title={copyLabel}
          >
            {isCopied && <CheckBoldIcon />}
            {!isCopied && <CopyBoldIcon />}
          </IconButton>
        </div>
        <span className={styles.status} role="status" aria-live="polite">
          {isCopied && t('access.code.copied')}
        </span>
      </div>

      <p className={styles.description}>{t('admin.teachers.result.description')}</p>

      <div className={styles.actions}>
        <Button
          nativeButton={false}
          render={<Link to="/admin/people/teachers/$userId" params={{ userId: result.user_id }} />}
        >
          {t('profile.open')}
        </Button>
        <Button type="button" variant="ghost" onClick={onRegisterAnother}>
          {t('admin.teachers.result.another')}
        </Button>
      </div>
    </Page.Root>
  )
}
