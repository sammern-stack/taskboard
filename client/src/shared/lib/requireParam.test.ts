import { describe, it, expect } from 'vitest'
import { requireParam } from './requireParam'

describe('requireParam', () => {
  it("returns the param's value when the param exists", () => {
    expect(requireParam({ boardId: 'b-42' }, 'boardId')).toBe('b-42')
  })

  it('throws naming the param when the param is missing', () => {
    expect(() => requireParam({}, 'boardId')).toThrow(':boardId')
  })

  it('throws naming the requested param when only other params exist', () => {
    expect(() => requireParam({ boardId: 'b-42' }, 'listId')).toThrow(':listId')
  })
})
