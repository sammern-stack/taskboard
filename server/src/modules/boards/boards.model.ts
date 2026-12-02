import mongoose from 'mongoose'
import {
  BOARD_DESC_MAX_LENGTH,
  BOARD_NAME_MAX_LENGTH
} from './boards.constants.js'

const boardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
      maxLength: BOARD_NAME_MAX_LENGTH
    },
    description: {
      type: String,
      trim: true,
      maxLength: BOARD_DESC_MAX_LENGTH
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
)

boardSchema.index({ createdAt: 1, _id: 1 })

export const BoardModel = mongoose.model('Board', boardSchema)
export type BoardDocument = mongoose.InferSchemaType<typeof boardSchema>
