export const REPORT_SENDING_DELAY_MS = 1200
export const REPORT_COOLDOWN_SECONDS = 3
export const REPORT_COOLDOWN_TICK_MS = 1000

export const ReportPhase = {
  Sending: 'Sending',
  Sent: 'Sent',
} as const
export type ReportPhase = (typeof ReportPhase)[keyof typeof ReportPhase]
