import { Link, type NotFoundRouteProps } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import { getRequestId } from '#/lib/api'
import { ErrorPage } from '#/routes/-components/error-page'

export const StudentNotFound = (props: NotFoundRouteProps) => {
  const requestId = getRequestId(props.data)

  return (
    <ErrorPage.Root>
      <ErrorPage.Title>Не вдалося знайти цей профіль</ErrorPage.Title>
      <ErrorPage.Description>Перевір, чи правильне посилання.</ErrorPage.Description>
      <Button nativeButton={false} render={<Link to="/" />}>
        На головну
      </Button>
      {requestId && <ErrorPage.RequestId value={requestId} />}
    </ErrorPage.Root>
  )
}
