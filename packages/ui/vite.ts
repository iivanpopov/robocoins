import { fileURLToPath } from "node:url"

import icons from "unplugin-icons/vite"

const UI_DIR = fileURLToPath(new URL(".", import.meta.url))

export const createIconsPlugin = () =>
  icons({
    compiler: "jsx",
    jsx: "react",
    scale: 1,
    collectionsNodeResolvePath: [process.cwd(), UI_DIR],
    iconCustomizer: (collection, _icon, props) => {
      props["data-icon"] = collection
      props["aria-hidden"] = "true"
    },
  })
