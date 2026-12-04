export type Board = {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

export type CreateBoardInput = Pick<Board, 'name' | 'description'>
export type UpdateBoardInput = Partial<CreateBoardInput>
