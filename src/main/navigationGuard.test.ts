import { describe, expect, it } from 'vitest'
import { isInternalUrl } from './navigationGuard'

describe('isInternalUrl', () => {
  const prod = 'file:///Applications/Engram.app/Contents/Resources/app.asar/out/renderer/index.html'
  const dev = 'http://localhost:5173/'

  it('prod: only the bundled index.html is internal', () => {
    expect(isInternalUrl(prod, prod)).toBe(true)
    expect(isInternalUrl(`${prod}#/settings`, prod)).toBe(true)
    expect(isInternalUrl(`${prod}?x=1`, prod)).toBe(true)
    expect(isInternalUrl('file:///etc/passwd', prod)).toBe(false)
    expect(
      isInternalUrl('file:///Applications/Engram.app/Contents/Resources/other.html', prod),
    ).toBe(false)
    expect(isInternalUrl('https://evil.example/', prod)).toBe(false)
  })

  it('dev: the dev-server origin is internal, anything else is not', () => {
    expect(isInternalUrl('http://localhost:5173/', dev)).toBe(true)
    expect(isInternalUrl('http://localhost:5173/src/main.tsx?t=1', dev)).toBe(true)
    expect(isInternalUrl('http://localhost:5174/', dev)).toBe(false)
    expect(isInternalUrl('https://localhost:5173/', dev)).toBe(false)
    expect(isInternalUrl('http://127.0.0.1:5173/', dev)).toBe(false)
    expect(isInternalUrl('file:///etc/passwd', dev)).toBe(false)
  })

  it('rejects unparseable or exotic URLs', () => {
    expect(isInternalUrl('not a url', prod)).toBe(false)
    expect(isInternalUrl('javascript:alert(1)', dev)).toBe(false)
    expect(isInternalUrl('data:text/html,hi', prod)).toBe(false)
    expect(isInternalUrl(prod, 'about:blank')).toBe(false)
  })
})
