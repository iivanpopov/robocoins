import { Link, type ErrorComponentProps } from '@tanstack/react-router'

import { ResponseError } from '#/api/.kubb/client'
import { ValidationError } from '#/api/.kubb/standardSchema'
import { Button } from '#/components/ui/button'
import { ConnectionError, getRequestId } from '#/routes/-lib/api'

import { ErrorPage } from '../error-page'

const getErrorContent = (
  error: unknown,
): { title: string; description: string; action: 'retry' | 'home' | 'login' } => {
  const status =
    ResponseError.is(error) || error instanceof ValidationError ? error.status : undefined
  if (error instanceof ConnectionError)
    return {
      action: 'retry',
      title: 'Не вдалося з’єднатися',
      description: 'Перевір, чи є інтернет, і спробуй ще раз.',
    }
  if (status === 401)
    return {
      action: 'login',
      title: 'Увійди ще раз',
      description: 'Щоб відкрити цю сторінку, потрібно увійти у свій акаунт.',
    }
  if (status === 403)
    return {
      action: 'home',
      title: 'Сюди немає доступу',
      description: 'Ця сторінка закрита для твого акаунта.',
    }
  if (status === 404 || status === 410)
    return {
      action: 'home',
      title: 'За цим посиланням нічого немає',
      description: 'Перевір адресу або повернися на головну.',
    }
  if (status === 429)
    return {
      action: 'retry',
      title: 'Потрібна коротка перерва',
      description: 'Ми отримали багато запитів. Зачекай трохи й спробуй ще раз.',
    }
  if (status === 408 || status === 504)
    return {
      action: 'retry',
      title: 'Відповідь затримується',
      description: 'Сторінка не встигла завантажитися. Спробуй ще раз.',
    }
  if (status === 409)
    return {
      action: 'retry',
      title: 'Дані вже змінилися',
      description: 'Онови сторінку, щоб побачити останні зміни.',
    }
  if (status && status >= 500)
    return {
      action: 'retry',
      title: 'У нас щось зламалося',
      description: 'Зараз ми не можемо відкрити сторінку. Спробуй ще раз трохи пізніше.',
    }
  if (status === 400 || status === 422)
    return {
      action: 'home',
      title: 'Частина даних не підходить',
      description:
        'Не вдалося відкрити сторінку з такими даними. Перейди на головну й відкрий її звідти.',
    }
  if (status && status >= 400)
    return {
      action: 'home',
      title: 'Не вдалося виконати запит',
      description: 'Перевір посилання або повернися на головну.',
    }
  return {
    action: 'retry',
    title: 'Не вдалося відкрити сторінку',
    description: 'Спробуй завантажити її ще раз.',
  }
}

export const ErrorComponent = ({ error }: ErrorComponentProps) => {
  const content = getErrorContent(error)
  const requestId = getRequestId(error)

  const handleRetry = () => window.location.reload()

  return (
    <ErrorPage.Root>
      <ErrorPage.Title>{content.title}</ErrorPage.Title>
      <ErrorPage.Description>{content.description}</ErrorPage.Description>
      {content.action === 'login' && (
        <Button nativeButton={false} render={<Link to="/login" />}>
          Увійти
        </Button>
      )}
      {content.action === 'home' && (
        <Button nativeButton={false} render={<Link to="/" />}>
          На головну
        </Button>
      )}
      {content.action === 'retry' && (
        <Button type="button" onClick={handleRetry}>
          Спробувати ще раз
        </Button>
      )}
      {requestId && <ErrorPage.RequestId value={requestId} />}
    </ErrorPage.Root>
  )
}
