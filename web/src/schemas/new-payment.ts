import z from 'zod'

export const newPaymentSchema = z.object({
  memberId: z.string().min(1, 'Selecione um membro'),
  amount: z.string().refine(val => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Valor deve ser um número maior que zero',
  }),
  dueDate: z.string().min(1, 'Escolha a data de vencimento'),
})

export type NewPaymentType = z.infer<typeof newPaymentSchema>
