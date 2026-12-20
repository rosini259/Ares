import { describe, expect, it } from 'vitest'
import { shouldOpenToastPanel } from '@/features/notifications/toastPanel'

describe('shouldOpenToastPanel', () => {
  it('opens on a desktop viewport with up to three active toasts', () => {
    expect(shouldOpenToastPanel(0, true)).toBe(true)
    expect(shouldOpenToastPanel(3, true)).toBe(true)
  })

  it('stays collapsed on a desktop viewport with more than three active toasts', () => {
    expect(shouldOpenToastPanel(4, true)).toBe(false)
    expect(shouldOpenToastPanel(5, true)).toBe(false)
  })

  it('stays collapsed on a mobile viewport whatever the count', () => {
    expect(shouldOpenToastPanel(0, false)).toBe(false)
    expect(shouldOpenToastPanel(3, false)).toBe(false)
  })
})
