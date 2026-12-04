import { useNavigation } from 'react-router'

export const useIsSubmitting = (): boolean => {
  const navigation = useNavigation()
  return navigation.formData !== undefined
}
