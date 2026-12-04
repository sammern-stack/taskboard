import { Form } from 'react-router'
import { BOARD_FORM_FIELDS } from './BoardForm.fields'

export const BoardForm = () => {
  return (
    <Form method="post">
      <label htmlFor="board-name">Name</label>
      <input id="board-name" name={BOARD_FORM_FIELDS.name} required />

      <label htmlFor="board-desc">Description</label>
      <input id="board-desc" name={BOARD_FORM_FIELDS.description} required />

      <button type="submit">Create board</button>
    </Form>
  )
}
