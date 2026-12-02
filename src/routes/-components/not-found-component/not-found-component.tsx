import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'

import { ErrorPage } from '../error-page'

export const NotFoundComponent = () => (
  <ErrorPage.Root>
    <ErrorPage.Title>Такої сторінки немає</ErrorPage.Title>
    <ErrorPage.Description>Перевір, чи правильне посилання.</ErrorPage.Description>
    <Button nativeButton={false} render={<Link to="/" />}>
      На головну
    </Button>
  </ErrorPage.Root>
)
