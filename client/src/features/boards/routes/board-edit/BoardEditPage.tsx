import { useActionData } from 'react-router'
import { useBoard } from '../board/useBoard'
import type { boardEditAction } from './boardEdit.action'
import { useIsSubmitting } from '@/shared/hooks/useIsSubmitting'
import { PageHeader } from '@/shared/ui/PageHeader/PageHeader'
import { BoardForm } from '../../components/BoardForm/BoardForm'

export const BoardEditPage = () => {
  const board = useBoard()
  const actionData = useActionData<typeof boardEditAction>()
  const isSubmitting = useIsSubmitting()

  return (
    <section>
      <PageHeader title="Edit board" />
      <BoardForm
        cancelTo={`/boards/${board.id}`}
        submitLabel="Save changes"
        pendingLabel="Saving..."
        defaultValues={board}
        errors={actionData?.error}
        isSubmitting={isSubmitting}
      />
    </section>
  )
}
