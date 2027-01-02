import { afterEach, describe, expect, it, vi } from 'vitest'
import { readStorageItem, writeStorageItem } from '@/lib/storage'

describe('browser storage helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('reads and writes string values', () => {
    expect(readStorageItem('ares-test')).toBeNull()
    writeStorageItem('ares-test', 'value')
    expect(readStorageItem('ares-test')).toBe('value')
  })

  it('returns null when reading throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    expect(readStorageItem('ares-test')).toBeNull()
  })

  it('ignores write errors', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    expect(() => writeStorageItem('ares-test', 'value')).not.toThrow()
  })
})
