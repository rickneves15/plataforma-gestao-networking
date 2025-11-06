import z from 'zod'

export const intentionSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  email: z.email('Email inválido'),
  business: z.string().min(2, 'Empresa é obrigatória'),
  message: z.string().min(10, 'Descreva por que deseja participar'),
})
