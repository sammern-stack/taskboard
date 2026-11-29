import { beforeEach, describe, expect, it } from 'vitest'
import { createFakeBoardRepository } from './boards.repository.fake.js'

describe('fake board repository', () => {
  let repository: ReturnType<typeof createFakeBoardRepository>

  beforeEach(() => {
    repository = createFakeBoardRepository()
  })

  it('creates a board with a hex id and matching timestamps', async () => {
    const board = await repository.create({ name: 'Homework' })

    expect(board.id).toMatch(/^[0-9a-f]{24}$/i)
    expect(board.createdAt).toBeInstanceOf(Date)
    expect(board.updatedAt).toEqual(board.createdAt)
  })

  it('keeps boards with the same name as separate records', async () => {
    const first = await repository.create({ name: 'Homework' })
    const second = await repository.create({ name: 'Homework' })
    const boards = await repository.findAll()

    expect(first.id).not.toBe(second.id)
    expect(boards).toHaveLength(2)
    expect(boards).toContainEqual(first)
    expect(boards).toContainEqual(second)
  })

  it('finds a created board and returns null for an unknown id', async () => {
    const board = await repository.create({ name: 'Homework' })

    expect(await repository.findById(board.id)).toEqual(board)
    expect(await repository.findById('unknown-id')).toBeNull()
  })

  it('updates supplied fields while preserving the rest and updating the timestamp', async () => {
    const board = await repository.create({
      name: 'Homework',
      description: 'Finish the exercises'
    })
    const updated = await repository.update(board.id, { name: 'Assignment' })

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
    expect(await repository.findById(board.id)).toEqual(updated)
  })

  it('returns null when updating an unknown id', async () => {
    expect(
      await repository.update('unknown-id', { name: 'Assignment' })
    ).toBeNull()
  })

  it('deletes a board and returns false when deleting it again', async () => {
    const board = await repository.create({ name: 'Homework' })
    const other = await repository.create({ name: 'Groceries' })

    expect(await repository.delete(board.id)).toBe(true)
    expect(await repository.findById(board.id)).toBeNull()
    expect(await repository.findAll()).toEqual([other])
    expect(await repository.delete(board.id)).toBe(false)
  })

  it('does not change stored data when a returned board is mutated', async () => {
    const board = await repository.create({ name: 'Homework' })
    board.name = 'Changed'

    expect(await repository.findById(board.id)).toMatchObject({
      name: 'Homework'
    })
  })
})
