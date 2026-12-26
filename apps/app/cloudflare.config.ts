import { defineConfig } from "cf/config"

export default defineConfig(({ mode }) => {
  const isDev = mode === "dev"

  return {
    worker: {
      name: isDev ? "robocoins-dev" : "robocoins",
      compatibilityDate: "2026-10-06",
      previewUrls: !isDev,
      workersDev: !isDev,
      assets: {
        notFoundHandling: "single-page-application",
      },
      domains: [isDev ? "dev.robocoins.tech" : "app.robocoins.tech"],
    },
  }
})
