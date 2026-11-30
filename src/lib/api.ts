import { client } from '#/api/.kubb/client'

const DEFAULT_PRODUCTION_API_URL = '58k2qxw.robocoins-dashboard.fly.dev'

const configuredApiUrl =
  typeof import.meta.env.VITE_API_URL === 'string' ? import.meta.env.VITE_API_URL.trim() : ''

const baseURL = configuredApiUrl || (import.meta.env.PROD ? DEFAULT_PRODUCTION_API_URL : '/api')

client.setConfig({
  baseURL,
  credentials: 'include',
})
