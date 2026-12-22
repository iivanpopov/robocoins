import { useTranslate } from "@kanjou/react"

import { useGetStudentCredentialsAuthMeCredentialsGet } from "#/api/hooks/useGetStudentCredentialsAuthMeCredentialsGet"
import { InlineError } from "#/routes/-components/inline-error"

import { MaskedReadOnlyField } from "../masked-read-only-field"

export interface StudentCredentialsFieldProps {
  userId: number
}

export const StudentCredentialsField = ({ userId }: StudentCredentialsFieldProps) => {
  const credentialsQuery = useGetStudentCredentialsAuthMeCredentialsGet()

  const t = useTranslate()

  const handleRetryCredentials = () => {
    void credentialsQuery.refetch()
  }

  return (
    <MaskedReadOnlyField.Root key={`code-${userId}`}>
      <MaskedReadOnlyField.Label htmlFor="settings-password">
        {t("settings.password")}
      </MaskedReadOnlyField.Label>
      <MaskedReadOnlyField.Control
        id="settings-password"
        value={credentialsQuery.data?.access_code ?? ""}
        showLabel={t("field.password.show")}
        hideLabel={t("field.password.hide")}
        placeholder={t("field.password.caption")}
      />
      {credentialsQuery.isError && (
        <InlineError onRetry={handleRetryCredentials} isRetrying={credentialsQuery.isFetching}>
          {t("settings.credentials.error")}
        </InlineError>
      )}
    </MaskedReadOnlyField.Root>
  )
}
