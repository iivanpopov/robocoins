import { useMutation } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'

import { useLoginAuthLoginPost } from '#/api/hooks/useLoginAuthLoginPost'
import { useDisclosure } from '#/hooks/use-disclosure'
import { useForm } from '#/hooks/use-form'
import { useKeyboardInset } from '#/hooks/use-keyboard-inset'
import { startGoogleOAuth } from '#/routes/-features/google-oauth'
import { rememberLogin } from '#/routes/-lib/auth-storage'
import { getHomePathByRole } from '#/routes/-lib/get-home-path'
import { isSessionError } from '#/routes/-lib/request-error'

import { LoginStateSchema } from '../-schemas'

export const useLoginPage = () => {
  const search = useSearch({ from: '/_auth/login/' })

  const googleNotice = useDisclosure(true)
  const passwordVisibility = useDisclosure()
  const keyboardInset = useKeyboardInset()

  const loginMutation = useLoginAuthLoginPost()
  const googleMutation = useMutation({ mutationFn: () => startGoogleOAuth('login') })

  const form = useForm({
    initialValues: { password: '' },
    schema: LoginStateSchema,
    shouldValidateOnChange: true,
    onChange: () => loginMutation.reset(),
  })

  const isSignInDisabled = loginMutation.isPending || googleMutation.isPending
  const hasPasswordError = !!(form.errors.password || loginMutation.isError)
  const isIncorrectPassword = loginMutation.isError && isSessionError(loginMutation.error)
  const passwordType = passwordVisibility.isOpen ? 'text' : 'password'

  const handleSubmit = form.handleSubmit(async (values) => {
    if (isSignInDisabled) return
    try {
      const response = await loginMutation.mutateAsync({ body: { code: values.password } })
      rememberLogin()
      window.location.assign(getHomePathByRole(response.user.role))
    } catch {
      return
    }
  })

  const handleGoogleLogin = async () => {
    if (googleMutation.isPending || loginMutation.isPending) return
    googleNotice.close()
    try {
      await googleMutation.mutateAsync()
    } catch {
      return
    }
  }

  const handleTogglePassword = () => {
    passwordVisibility.toggle()
  }

  return {
    state: {
      isSignInDisabled,
      googleNotice: googleNotice.isOpen && search.google,
      isPasswordVisible: passwordVisibility.isOpen,
      passwordType,
      hasPasswordError,
      isIncorrectPassword,
      keyboardInset,
    },
    mutations: {
      login: loginMutation,
      google: googleMutation,
    },
    functions: {
      handleSubmit,
      handleGoogleLogin,
      handleTogglePassword,
    },
    features: {
      form,
    },
  }
}
