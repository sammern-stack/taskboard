import { PageHeader } from '@/shared/ui/PageHeader/PageHeader'
import { BoardForm } from '../../components/BoardForm/BoardForm'
import { useActionData } from 'react-router'
import type { boardCreateAction } from './boardCreate.action'

export const BoardCreatePage = () => {
  const actionData = useActionData<typeof boardCreateAction>()

  return (
    <section>
      <PageHeader title="New board" />
      <BoardForm cancelTo="/boards" errors={actionData?.error} />
    </section>
  )
}
