import type { NotFoundRouteProps } from "@tanstack/react-router"
import { Link } from "@tanstack/react-router"

import { Button } from "#/components/ui/button"
import { ErrorPage } from "#/routes/-components/error-page"
import { getRequestId } from "#/routes/-lib/api"

export const StudentNotFound = ({ data }: NotFoundRouteProps) => {
  const requestId = getRequestId(data)

  return (
    <ErrorPage.Root>
      <ErrorPage.Title>Не вдалося знайти цей профіль</ErrorPage.Title>
      <ErrorPage.Description>Перевір, чи правильне посилання.</ErrorPage.Description>
      <Button nativeButton={false} render={<Link to="/" />}>
        На головну
      </Button>
      {!!requestId && <ErrorPage.RequestId value={requestId} />}
    </ErrorPage.Root>
  )
}
