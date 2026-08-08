import { z } from 'zod'

export const clientFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  phone: z.string().trim().min(1, 'Phone is required'),
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  intakeNotes: z.string().trim().optional(),
  tags: z.array(z.string().trim().min(1)),
})

export type ClientFormValues = z.infer<typeof clientFormSchema>
