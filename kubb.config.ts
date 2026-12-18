import { pluginFetch } from '@kubb/plugin-fetch'
import { pluginReactQuery } from '@kubb/plugin-react-query'
import { pluginTs } from '@kubb/plugin-ts'
import { pluginValibot } from '@kubb/plugin-valibot'
import { defineConfig } from 'kubb/config'

import 'dotenv/config'

export default defineConfig({
  input: `${process.env.VITE_API_URL}/openapi.json`,
  output: { path: './generated/api', clean: true },
  plugins: [
    pluginTs({ enum: { constCasing: 'pascalCase', keyCasing: 'pascalCase' } }),
    pluginFetch({ baseURL: '/api' }),
    pluginReactQuery({ hooks: true }),
    pluginValibot(),
  ],
})
