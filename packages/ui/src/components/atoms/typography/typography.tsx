import { useRender } from "@base-ui/react/use-render"

import { cn } from "../../../lib/cn"

import styles from "./typography.module.css"

export interface TypographyProps extends useRender.ComponentProps<"div"> {
  variant: "display" | "title" | "subtitle" | "accent" | "caption"
  pixelify?: boolean
}

export const Typography = ({ variant, pixelify, className, render, ...props }: TypographyProps) =>
  useRender({
    defaultTagName: "div",
    render,
    props: {
      "data-variant": variant,
      "data-pixelify": pixelify ? "" : undefined,
      ...props,
      className: cn(styles.root, className),
    },
  })
