import type { Params } from 'react-router'

export const requireParam = (params: Params, name: string): string => {
  const param = params[name]
  if (param === undefined) {
    throw new Error(`Missing param :${name} in the route path`)
  }
  return param
}
