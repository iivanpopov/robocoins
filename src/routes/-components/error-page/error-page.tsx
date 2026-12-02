import type { PropsWithChildren } from 'react'

import { Typography } from '#/components/ui/typography'

import styles from './error-page.module.css'

const Root = (props: PropsWithChildren) => (
  <main className={styles.root}>
    <div className={styles.content}>{props.children}</div>
  </main>
)

const Title = (props: PropsWithChildren) => (
  <Typography variant="title" render={<h1 />}>
    {props.children}
  </Typography>
)

const Description = (props: PropsWithChildren) => (
  <Typography variant="caption" render={<p />}>
    {props.children}
  </Typography>
)

const RequestId = (props: { value: string }) => (
  <Typography variant="caption" className={styles.reference} render={<p />}>
    Код запиту
    <br />
    <span className={styles.identifier}>{props.value}</span>
  </Typography>
)

export const ErrorPage = { Root, Title, Description, RequestId }
