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
      const boards = await context.repository.findAll({ page: 1, limit: 20 })

      expect(first.id).not.toBe(second.id)
      expect(boards.items).toHaveLength(2)
      expect(boards.items).toContainEqual(first)
      expect(boards.items).toContainEqual(second)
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
      expect(
        (await context.repository.findAll({ page: 1, limit: 20 })).items
      ).toEqual([other])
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

      const boards = (await context.repository.findAll({ page: 1, limit: 20 }))
        .items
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

    it('with 25 boards created, page 1 with limit: 10 returns 10 items and total: 25', async () => {
      const boards = []
      for (let i = 1; i <= 25; i++) {
        boards.push(await context.repository.create({ name: `Board ${i}` }))
      }

      const result = await context.repository.findAll({ page: 1, limit: 10 })
      expect(result.items).toHaveLength(10)
      expect(result.total).toBe(25)
      expect(result.items).toEqual(boards.slice(0, 10))
    })

    it('page 3 returns the last 5, and page 4 returns an empty items array with total still 25', async () => {
      const boards = []
      for (let i = 1; i <= 25; i++) {
        boards.push(await context.repository.create({ name: `Board ${i}` }))
      }

      const page3 = await context.repository.findAll({ page: 3, limit: 10 })
      expect(page3.items).toHaveLength(5)
      expect(page3.total).toBe(25)
      expect(page3.items).toEqual(boards.slice(20, 25))

      const page4 = await context.repository.findAll({ page: 4, limit: 10 })
      expect(page4.items).toHaveLength(0)
      expect(page4.total).toBe(25)
    })

    it('fetch all three pages and join them: the result equals all 25 boards in creation order, with no duplicates and none missing', async () => {
      const boards = []
      for (let i = 1; i <= 25; i++) {
        boards.push(await context.repository.create({ name: `Board ${i}` }))
      }

      const page1 = await context.repository.findAll({ page: 1, limit: 10 })
      const page2 = await context.repository.findAll({ page: 2, limit: 10 })
      const page3 = await context.repository.findAll({ page: 3, limit: 10 })

      const allFetched = [...page1.items, ...page2.items, ...page3.items]
      expect(allFetched).toHaveLength(25)
      expect(allFetched).toEqual(boards)

      const ids = new Set(allFetched.map((b) => b.id))
      expect(ids.size).toBe(25)
    })

    it('an empty store returns items: [] and total: 0', async () => {
      const result = await context.repository.findAll({ page: 1, limit: 20 })
      expect(result.items).toEqual([])
      expect(result.total).toBe(0)
    })
  })
}
