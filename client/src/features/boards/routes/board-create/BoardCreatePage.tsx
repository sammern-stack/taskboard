import { PageHeader } from '@/shared/ui/PageHeader/PageHeader'
import { BoardForm } from '../../components/BoardForm/BoardForm'

export const BoardCreatePage = () => {
  return (
    <section>
      <PageHeader title="New board" />
      <BoardForm cancelTo="/boards" />
    </section>
  )
}
