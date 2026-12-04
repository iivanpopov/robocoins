import type { PropsWithChildren } from 'react'

import { Typography } from '#/components/ui/typography'

import styles from './error-page.module.css'

const Root = ({ children }: PropsWithChildren) => (
  <main className={styles.root}>
    <div className={styles.content}>{children}</div>
  </main>
)

const Title = ({ children }: PropsWithChildren) => (
  <Typography variant="title" render={<h1 />}>
    {children}
  </Typography>
)

const Description = ({ children }: PropsWithChildren) => (
  <Typography variant="caption" render={<p />}>
    {children}
  </Typography>
)

interface RequestIdProps {
  value: string
}

const RequestId = ({ value }: RequestIdProps) => (
  <Typography variant="caption" className={styles.reference} render={<p />}>
    Код запиту
    <br />
    <span className={styles.identifier}>{value}</span>
  </Typography>
)

export const ErrorPage = { Root, Title, Description, RequestId }
