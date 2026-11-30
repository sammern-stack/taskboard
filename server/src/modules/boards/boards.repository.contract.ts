import { afterEach, beforeEach, describe, it, expect } from 'vitest'
import type { BoardRepository } from './boards.types.js'

type CreateContext = {
  repository: BoardRepository
  cleanup?: () => Promise<void>
}

export async function runBoardRepositoryContract(
  name: string,
  createContext: () => CreateContext | Promise<CreateContext>
) {
  describe(name, () => {
    let context: CreateContext

    beforeEach(async () => {
      context = await createContext()
    })

    afterEach(async () => {
      await context.cleanup?.()
    })

    it('creates a board with a hex id and matching timestamps', async () => {
      const board = await context.repository.create({ name: 'Homework' })

      expect(board.id).toMatch(/^[0-9a-f]{24}$/i)
      expect(board.createdAt).toBeInstanceOf(Date)
      expect(board.updatedAt).toEqual(board.createdAt)
    })

    it('keeps boards with the same name as separate records', async () => {
      const first = await context.repository.create({ name: 'Homework' })
      const second = await context.repository.create({ name: 'Homework' })
      const boards = await context.repository.findAll()

      expect(first.id).not.toBe(second.id)
      expect(boards).toHaveLength(2)
      expect(boards).toContainEqual(first)
      expect(boards).toContainEqual(second)
    })

    it('finds a created board and returns null for an unknown id', async () => {
      const board = await context.repository.create({ name: 'Homework' })

      expect(await context.repository.findById(board.id)).toEqual(board)
      expect(await context.repository.findById('unknown-id')).toBeNull()
    })

    it('updates supplied fields while preserving the rest and updating the timestamp', async () => {
      const board = await context.repository.create({
        name: 'Homework',
        description: 'Finish the exercises'
      })
      await new Promise((resolve) => setTimeout(resolve, 5))
      const updated = await context.repository.update(board.id, {
        name: 'Assignment'
      })

      expect(updated).toMatchObject({
        id: board.id,
        name: 'Assignment',
        description: board.description,
        createdAt: board.createdAt,
        updatedAt: expect.any(Date)
      })
      expect(updated?.updatedAt.getTime()).toBeGreaterThanOrEqual(
        board.updatedAt.getTime()
      )
      expect(await context.repository.findById(board.id)).toEqual(updated)
    })

    it('returns null when trying to access a board with a malformed-id', async () => {
      await context.repository.create({ name: 'Homework' })
      expect(await context.repository.findById('malformed-id')).toBeNull()
    })

    it('returns null when trying to update with a malformed id', async () => {
      expect(
        await context.repository.update('malformed-id', { name: 'Assignment' })
      ).toBeNull()
    })

    it('returns false when trying to delete with a malformed-id', async () => {
      await context.repository.create({ name: 'Homework' })
      expect(await context.repository.delete('malformed-id')).toBe(false)
    })

    it('deletes a board and returns false when deleting it again', async () => {
      const board = await context.repository.create({ name: 'Homework' })
      const other = await context.repository.create({ name: 'Groceries' })

      expect(await context.repository.delete(board.id)).toBe(true)
      expect(await context.repository.findById(board.id)).toBeNull()
      expect(await context.repository.findAll()).toEqual([other])
      expect(await context.repository.delete(board.id)).toBe(false)
    })

    it('does not change stored data when a returned board is mutated', async () => {
      const board = await context.repository.create({ name: 'Homework' })
      board.name = 'Changed'

      expect(await context.repository.findById(board.id)).toMatchObject({
        name: 'Homework'
      })
    })

    it('findAll returns boards in creation order', async () => {
      const first = await context.repository.create({ name: 'Board No.1' })
      const second = await context.repository.create({ name: 'Board No.2' })
      const third = await context.repository.create({ name: 'Board No.3' })

      const boards = await context.repository.findAll()
      expect(boards).toEqual([first, second, third])
    })

    it('creating without desc, desc is undefined, when exists keeps it', async () => {
      const first = await context.repository.create({
        name: 'Board without desc'
      })
      const second = await context.repository.create({
        name: 'Board with desc',
        description: 'some description'
      })

      expect(first.description).toEqual(undefined)
      expect(second.description).toBe('some description')
    })

    it('updating the name preserves the description', async () => {
      const board = await context.repository.create({
        name: 'Board',
        description: 'Description'
      })
      await new Promise((resolve) => setTimeout(resolve, 5))
      const updated = await context.repository.update(board.id, {
        name: 'New board'
      })

      expect(updated).toMatchObject({
        name: 'New board',
        description: 'Description'
      })
    })

    it('updating the description preserves the name', async () => {
      const board = await context.repository.create({
        name: 'Board',
        description: 'Description'
      })
      await new Promise((resolve) => setTimeout(resolve, 5))
      const updated = await context.repository.update(board.id, {
        description: 'New description'
      })

      expect(updated).toMatchObject({
        name: 'Board',
        description: 'New description'
      })
    })
  })
}
