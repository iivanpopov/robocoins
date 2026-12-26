import react from "@astrojs/react"
import { createIconsPlugin } from "@robocoins/ui/vite"
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://robocoins.tech",
  output: "static",
  integrations: [react()],
  vite: {
    plugins: [createIconsPlugin()],
    ssr: { noExternal: ["@robocoins/ui"] },
  },
})
