import { client } from '#/api/.kubb/client'
import { API_URL } from '#/constants'

client.setConfig({
  baseURL: API_URL,
  credentials: 'include',
})
