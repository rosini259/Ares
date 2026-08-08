import { describe, expect, it } from 'vitest'
import { clientFormSchema } from '@/lib/validation/client'

describe('clientFormSchema', () => {
  it('accepts a valid client', () => {
    const result = clientFormSchema.safeParse({
      name: 'Aya Mansour',
      phone: '+201000000001',
      email: 'aya@example.test',
      intakeNotes: 'Weight loss goal',
      tags: ['Weight Loss'],
    })
    expect(result.success).toBe(true)
  })

  it('rejects a blank name', () => {
    const result = clientFormSchema.safeParse({
      name: '',
      phone: '+201000000001',
      email: 'aya@example.test',
      tags: [],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'name')).toBe(true)
    }
  })

  it('rejects a blank phone', () => {
    const result = clientFormSchema.safeParse({
      name: 'Aya',
      phone: '  ',
      email: 'aya@example.test',
      tags: [],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'phone')).toBe(true)
    }
  })

  it('rejects an invalid email', () => {
    const result = clientFormSchema.safeParse({
      name: 'Aya',
      phone: '+201000000001',
      email: 'not-an-email',
      tags: [],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'email')).toBe(true)
    }
  })

  it('accepts empty tags and omitting intake notes', () => {
    const result = clientFormSchema.safeParse({
      name: 'Aya',
      phone: '+201000000001',
      email: 'aya@example.test',
      tags: [],
    })
    expect(result.success).toBe(true)
  })
})
