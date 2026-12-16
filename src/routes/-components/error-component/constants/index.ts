export interface ErrorContent {
  title: string
  description: string
  action: 'retry' | 'home' | 'login'
}

export const CONNECTION_ERROR_CONTENT: ErrorContent = {
  action: 'retry',
  title: 'Не вдалося з’єднатися',
  description: 'Перевір, чи є інтернет, і спробуй ще раз.',
}

export const TIMEOUT_ERROR_CONTENT: ErrorContent = {
  action: 'retry',
  title: 'Відповідь затримується',
  description: 'Сторінка не встигла завантажитися. Спробуй ще раз.',
}

const NOT_FOUND_ERROR_CONTENT: ErrorContent = {
  action: 'home',
  title: 'За цим посиланням нічого немає',
  description: 'Перевір адресу або повернися на головну.',
}

const VALIDATION_ERROR_CONTENT: ErrorContent = {
  action: 'home',
  title: 'Частина даних не підходить',
  description:
    'Не вдалося відкрити сторінку з такими даними. Перейди на головну й відкрий її звідти.',
}

export const STATUS_ERROR_CONTENT: Record<number, ErrorContent> = {
  400: VALIDATION_ERROR_CONTENT,
  401: {
    action: 'login',
    title: 'Увійди ще раз',
    description: 'Щоб відкрити цю сторінку, потрібно увійти у свій акаунт.',
  },
  403: {
    action: 'home',
    title: 'Сюди немає доступу',
    description: 'Ця сторінка закрита для твого акаунта.',
  },
  404: NOT_FOUND_ERROR_CONTENT,
  408: TIMEOUT_ERROR_CONTENT,
  409: {
    action: 'retry',
    title: 'Дані вже змінилися',
    description: 'Онови сторінку, щоб побачити останні зміни.',
  },
  410: NOT_FOUND_ERROR_CONTENT,
  422: VALIDATION_ERROR_CONTENT,
  429: {
    action: 'retry',
    title: 'Потрібна коротка перерва',
    description: 'Ми отримали багато запитів. Зачекай трохи й спробуй ще раз.',
  },
  504: TIMEOUT_ERROR_CONTENT,
}

export const SERVER_ERROR_CONTENT: ErrorContent = {
  action: 'retry',
  title: 'У нас щось зламалося',
  description: 'Зараз ми не можемо відкрити сторінку. Спробуй ще раз трохи пізніше.',
}

export const CLIENT_ERROR_CONTENT: ErrorContent = {
  action: 'home',
  title: 'Не вдалося виконати запит',
  description: 'Перевір посилання або повернися на головну.',
}

export const DEFAULT_ERROR_CONTENT: ErrorContent = {
  action: 'retry',
  title: 'Не вдалося відкрити сторінку',
  description: 'Спробуй завантажити її ще раз.',
}
