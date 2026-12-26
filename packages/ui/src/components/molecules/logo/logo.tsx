import { Typography } from "../../atoms/typography"

export interface LogoProps {
  className?: string
}

export const Logo = ({ className }: LogoProps) => (
  <Typography
    variant="display"
    pixelify
    render={<span />}
    className={className}
    role="img"
    aria-label="Robocoins"
  >
    R<span>o</span>b<span>o</span>c<span>o</span>in
    <span>s</span>
  </Typography>
)
