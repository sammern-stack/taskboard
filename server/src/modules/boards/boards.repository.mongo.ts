import { BoardModel, type BoardDocument } from './boards.model.js'
import type { Board, BoardRepository } from './boards.types.js'
import mongoose from 'mongoose'

const isValidId = (id: string) => mongoose.isObjectIdOrHexString(id)

type MongooseBoard = BoardDocument & { _id: mongoose.Types.ObjectId }
const normalizeBoard = (board: MongooseBoard): Board => ({
  id: board._id.toString(),
  name: board.name,
  ...(board.description != null && {
    description: board.description
  }),
  createdAt: board.createdAt,
  updatedAt: board.updatedAt
})

export const createMongoBoardRepository = (): BoardRepository => ({
  create: async (board) => {
    const doc = await BoardModel.create(board)
    return normalizeBoard(doc.toObject())
  },
  findAll: async () => {
    const docs = await BoardModel.find().sort({ createdAt: 1, _id: 1 }).lean()
    return docs.map(normalizeBoard)
  },
  findById: async (id) => {
    if (!isValidId(id)) return null

    const doc = await BoardModel.findById(id).lean()
    return doc ? normalizeBoard(doc) : null
  },
  update: async (id, updates) => {
    if (!isValidId(id)) return null

    const doc = await BoardModel.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
      runValidators: true
    }).lean()

    return doc ? normalizeBoard(doc) : null
  },
  delete: async (id) => {
    if (!isValidId(id)) return false
    const deleted = await BoardModel.deleteOne({ _id: id })
    return deleted.deletedCount === 1
  }
})
