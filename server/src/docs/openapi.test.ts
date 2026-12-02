import { describe, expect, it } from 'vitest'
import { buildOpenApiDocument } from './openapi.js'

const methods = [
  'get',
  'post',
  'put',
  'delete',
  'options',
  'head',
  'patch',
  'trace'
] as const

const collectRefs = (value: unknown): string[] => {
  if (typeof value !== 'object' || value === null) return []

  return Object.entries(value).flatMap(([key, child]) => {
    if (key === '$ref') {
      expect(typeof child).toBe('string')
      return typeof child === 'string' ? [child] : []
    }

    return collectRefs(child)
  })
}

describe('OpenAPI document', () => {
  const document = buildOpenApiDocument()
  const paths = document.paths ?? {}
  const operations = Object.entries(paths).flatMap(([path, pathItem]) =>
    methods.flatMap((method) => {
      const operation = pathItem?.[method]
      return operation ? [{ path, method, operation }] : []
    })
  )

  it('uses OpenAPI 3.1.0', () => {
    expect(document.openapi).toBe('3.1.0')
  })

  it.each([
    ['/api/v1/boards', 'get'],
    ['/api/v1/boards', 'post'],
    ['/api/v1/boards/{id}', 'get'],
    ['/api/v1/boards/{id}', 'patch'],
    ['/api/v1/boards/{id}', 'delete'],
    ['/api/health', 'get'],
    ['/api/ready', 'get']
  ])('documents %s %s', (path, method) => {
    expect(
      operations.some((item) => item.path === path && item.method === method)
    ).toBe(true)
  })

  it('uses a unique operationId for every operation', () => {
    const ids = operations.map(({ operation }) => operation.operationId)

    for (const id of ids) {
      expect(id).toEqual(expect.any(String))
      expect(id).not.toBe('')
    }
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('resolves every reference within components.schemas', () => {
    const refs = collectRefs(document)
    expect(refs.length).toBeGreaterThan(0)

    for (const ref of refs) {
      expect(ref).toMatch(/^#\/components\/schemas\/.+/)
      const segments = ref.slice('#/components/schemas/'.length).split('/')
      let target: unknown = document.components?.schemas

      for (const segment of segments) {
        expect(segment).not.toMatch(/~(?![01])/)
        const key = segment.replace(/~1/g, '/').replace(/~0/g, '~')
        expect(
          typeof target === 'object' &&
            target !== null &&
            Object.hasOwn(target, key),
          `Unresolved reference: ${ref}`
        ).toBe(true)
        if (
          typeof target !== 'object' ||
          target === null ||
          !Object.hasOwn(target, key)
        ) {
          break
        }
        target = Object.getOwnPropertyDescriptor(target, key)?.value
      }
    }
  })

  it('documents a success response for every operation', () => {
    for (const { path, method, operation } of operations) {
      expect(
        Object.keys(operation.responses ?? {}).some((status) =>
          /^2(?:\d{2}|XX)$/.test(status)
        ),
        `${method.toUpperCase()} ${path} has no 2xx response`
      ).toBe(true)
    }
  })
})
