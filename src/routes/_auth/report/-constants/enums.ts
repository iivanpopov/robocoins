export const ReportPhase = {
  Sending: 'Sending',
  Sent: 'Sent',
} as const
export type ReportPhase = (typeof ReportPhase)[keyof typeof ReportPhase]
