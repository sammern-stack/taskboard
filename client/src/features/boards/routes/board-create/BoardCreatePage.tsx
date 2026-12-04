import { PageHeader } from '@/shared/ui/PageHeader/PageHeader'
import { BoardForm } from '../../components/BoardForm/BoardForm'
import { useActionData } from 'react-router'
import type { boardCreateAction } from './boardCreate.action'
import { useIsSubmitting } from '@/shared/hooks/useIsSubmitting'

export const BoardCreatePage = () => {
  const actionData = useActionData<typeof boardCreateAction>()
  const isSubmitting = useIsSubmitting()

  return (
    <section>
      <PageHeader title="New board" />
      <BoardForm
        cancelTo="/boards"
        errors={actionData?.error}
        submitLabel="Create board"
        pendingLabel="Creating..."
        isSubmitting={isSubmitting}
      />
    </section>
  )
}
