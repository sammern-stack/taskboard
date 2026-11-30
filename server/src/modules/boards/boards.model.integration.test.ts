import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { BoardModel } from './boards.model.js'
import { connectDatabase, disconnectDatabase } from '../../lib/database.js'
import { env } from '../../config/env.js'
import mongoose from 'mongoose'

const invalidNames = [
  ['empty string', ''],
  ['only whitespaces', '   '],
  ['101 characters', 'a'.repeat(101)]
] as const

describe('integration tests for board model', () => {
  beforeAll(async () => await connectDatabase(env.MONGODB_URI))
  afterAll(async () => await disconnectDatabase())
  beforeEach(async () => await BoardModel.deleteMany({}))

  it('board created with name is saved with default fields, desc is undefined', async () => {
    const newBoard = await BoardModel.create({ name: 'Homework' })
    expect(newBoard.name).toBe('Homework')
    expect(newBoard).toHaveProperty('_id')
    expect(newBoard).toHaveProperty('createdAt')
    expect(newBoard.createdAt).toBeInstanceOf(Date)
    expect(newBoard).toHaveProperty('updatedAt')
    expect(newBoard.updatedAt).toBeInstanceOf(Date)
    expect(newBoard.description).toBeUndefined()
  })

  it('the name is trimmed before saving in db', async () => {
    const newBoard = await BoardModel.create({ name: '  Homework  ' })
    expect(newBoard.name).toBe('Homework')
  })

  it('a missing name is rejected with mongoose.Error.ValidationError', async () => {
    await expect(BoardModel.create({})).rejects.toBeInstanceOf(
      mongoose.Error.ValidationError
    )
  })

  it.each(invalidNames)(
    'empty name or only spaces are rejected: %s',
    async (_desc, current) => {
      const newBoard = BoardModel.create({ name: current })
      await expect(newBoard).rejects.toBeInstanceOf(
        mongoose.Error.ValidationError
      )
    }
  )

  it('name with 100 characters gets accepted', async () => {
    const newBoard = await BoardModel.create({ name: 'a'.repeat(100) })
    expect(newBoard.name).toBe('a'.repeat(100))
  })

  it('description with 501 or more characters is rejected', async () => {
    const newBoard = BoardModel.create({
      name: 'Homework',
      description: 'd'.repeat(501)
    })
    await expect(newBoard).rejects.toBeInstanceOf(
      mongoose.Error.ValidationError
    )
  })

  it('description with exactly 500 characters is accepted', async () => {
    const newBoard = await BoardModel.create({
      name: 'Homework',
      description: 'd'.repeat(500)
    })
    expect(newBoard).toMatchObject({
      name: 'Homework',
      description: 'd'.repeat(500)
    })
  })

  it('creating a board with an unknown field, the field is dropped', async () => {
    const input = { name: 'Homework', owner: 'x' }
    const newBoard = await BoardModel.create(input)
    expect(newBoard.toObject()).not.toHaveProperty('owner')
  })

  it('update with invalid name should reject', async () => {
    const newBoard = await BoardModel.create({ name: 'Homework' })
    await expect(
      BoardModel.findByIdAndUpdate(
        newBoard._id,
        { name: '' },
        { runValidators: true }
      )
    ).rejects.toBeInstanceOf(mongoose.Error.ValidationError)
  })

  it('updating updates the updatedAt and keeps createdAt intact', async () => {
    const newBoard = await BoardModel.create({ name: 'Homework' })
    await new Promise((r) => setTimeout(r, 5))
    const updated = await BoardModel.findByIdAndUpdate(
      newBoard._id,
      { name: 'More homework' },
      { returnDocument: 'after', runValidators: true }
    )
    expect(updated).not.toBeNull()
    expect(updated!.updatedAt.getTime()).toBeGreaterThanOrEqual(
      newBoard.updatedAt.getTime()
    )
    expect(updated!.createdAt).toEqual(newBoard.createdAt)
  })
})
