import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import {
  REPORT_COOLDOWN_SECONDS,
  REPORT_COOLDOWN_TICK_MS,
  REPORT_SENDING_DELAY_MS,
} from '../-constants/constants'
import { ReportPhase } from '../-constants/enums'

export const useReportPage = () => {
  const navigate = useNavigate({ from: '/report/' })

  const [phase, setPhase] = useState<ReportPhase>(ReportPhase.Sending)
  const [cooldownSeconds, setCooldownSeconds] = useState(0)

  const isSending = phase === ReportPhase.Sending
  const isSent = phase === ReportPhase.Sent
  const isCoolingDown = cooldownSeconds > 0

  const handleReturn = async () => {
    await navigate({
      to: '/register',
    })
  }

  useEffect(() => {
    if (phase !== ReportPhase.Sending) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setCooldownSeconds(REPORT_COOLDOWN_SECONDS)
      setPhase(ReportPhase.Sent)
    }, REPORT_SENDING_DELAY_MS)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== ReportPhase.Sent || cooldownSeconds <= 0) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1))
    }, REPORT_COOLDOWN_TICK_MS)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [phase, cooldownSeconds])

  return {
    state: {
      phase,
      cooldownSeconds,
      isSending,
      isSent,
      isCoolingDown,
    },
    functions: {
      handleReturn,
    },
  }
}
