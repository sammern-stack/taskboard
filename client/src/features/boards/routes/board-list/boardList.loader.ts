import { redirect, type LoaderFunctionArgs } from 'react-router'
import { listBoards } from '../../api/boards.api'
import { parsePageParam } from '@/shared/lib/pagination'

const PAGE_SIZE = 12

export const boardListLoader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url)
  const page = parsePageParam(url.searchParams.get('page'))

  const { data, meta } = await listBoards(
    { page, limit: PAGE_SIZE },
    request.signal
  )

  if (meta.totalPages > 0 && page > meta.totalPages) {
    throw redirect(`/boards?page=${meta.totalPages}`)
  }

  return { boards: data, meta }
}
