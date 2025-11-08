import z from 'zod'

export const StatusPayment = {
  PENDING: 'pending',
  PAID: 'paid',
  OVERDUE: 'overdue',
}

export const statusPaymentSchema = z.enum(StatusPayment)

export const paymentSchema = z.object({
  id: z.string(),
  amount: z.string(),
  due_date: z.date(),
  status: statusPaymentSchema,
  paid_at: z.date().nullable(),
})

export type Payment = z.infer<typeof paymentSchema>
