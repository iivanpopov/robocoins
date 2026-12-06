import { useNavigate } from '@tanstack/react-router'

export const useRealNamePage = () => {
  const navigate = useNavigate({ from: '/real-name/' })

  const handleReturn = async () => {
    await navigate({
      to: '/register',
    })
  }

  return {
    functions: {
      handleReturn,
    },
  }
}
