import z from 'zod'

export const signInSchema = z.object({
  email: z.email('Email inválido'),
  password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres'),
})

export type SignInType = z.infer<typeof signInSchema>
