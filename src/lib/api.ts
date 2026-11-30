import { client } from '#/api/.kubb/client'

client.setConfig({
  baseURL: import.meta.env.VITE_API_URL,
  credentials: 'include',
})
