import { describe, expect, it } from 'vitest'
import { switchLanguage } from '@/i18n/i18n'
import { clientFormSchema } from '@/lib/validation/client'
import { coachProfileSchema } from '@/lib/validation/coach'
import { subscriptionOfferSchema } from '@/lib/validation/subscription'

function firstError(result: {
  success: boolean
  error?: { issues: { message: string }[] }
}): string {
  return result.error?.issues[0]?.message ?? ''
}

describe('localized validation messages', () => {
  it('keeps exact English messages by default', () => {
    const clientResult = clientFormSchema.safeParse({
      name: '',
      phone: '',
      email: 'not-an-email',
      tags: [],
    })
    expect(firstError(clientResult)).toBe('Name is required')

    const coachResult = coachProfileSchema.safeParse({
      name: '',
      email: 'not-an-email',
      bio: '',
    })
    expect(firstError(coachResult)).toBe('Name is required')

    const offerResult = subscriptionOfferSchema.safeParse({
      title: '',
      durationDays: 0,
      price: -1,
      description: '',
    })
    expect(firstError(offerResult)).toBe('Title is required')
  })

  it('resolves messages in Arabic at parse time', async () => {
    await switchLanguage('ar')

    const clientResult = clientFormSchema.safeParse({
      name: '',
      phone: '',
      email: 'not-an-email',
      tags: [],
    })
    expect(firstError(clientResult)).toBe('الاسم مطلوب')

    const emailResult = clientFormSchema.safeParse({
      name: 'أحمد',
      phone: '01000000000',
      email: 'not-an-email',
      tags: [],
    })
    expect(firstError(emailResult)).toBe('أدخل عنوان بريد إلكتروني صالحًا')

    const coachResult = coachProfileSchema.safeParse({
      name: 'Coach',
      email: 'coach@ares.test',
      bio: 'a'.repeat(501),
    })
    expect(firstError(coachResult)).toBe('يجب ألا تتجاوز النبذة ٥٠٠ حرف')

    const offerResult = subscriptionOfferSchema.safeParse({
      title: '',
      durationDays: 30,
      price: 149,
      description: '',
    })
    expect(firstError(offerResult)).toBe('العنوان مطلوب')
  })
})
