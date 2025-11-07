import z from 'zod'

export const acceptInviteFormSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  email: z.email('Email inválido'),
  business: z.string().min(2, 'Empresa é obrigatória'),
  password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres'),
})

export type AcceptInviteFormType = z.infer<typeof acceptInviteFormSchema>
