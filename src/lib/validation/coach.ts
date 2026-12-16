import { z } from 'zod'

export const coachProfileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'Name is too long'),
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  bio: z.string().trim().max(500, 'Bio must be 500 characters or fewer').optional(),
  photoUrl: z.string().optional(),
})

export type CoachProfileValues = z.infer<typeof coachProfileSchema>

export const BIO_MAX_LENGTH = 500
