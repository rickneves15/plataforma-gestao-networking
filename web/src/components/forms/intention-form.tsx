'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type z from 'zod'
import { Button } from '~/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '~/components/ui/form'
import { Input } from '~/components/ui/input'
import { Spinner } from '~/components/ui/spinner'
import { Textarea } from '~/components/ui/textarea'
import { api } from '~/lib/api'
import { useAuth } from '~/providers/auth-provider'
import { intentionSchema } from '~/schemas/intention-form.schema'

export function IntentionForm() {
  const [isPending, startTransition] = useTransition()
  const { onVerifyToken } = useAuth()

  const form = useForm<z.infer<typeof intentionSchema>>({
    resolver: zodResolver(intentionSchema),
    defaultValues: {
      name: '',
      email: '',
      business: '',
      message: '',
    },
  })

  const onSubmit = (data: z.infer<typeof intentionSchema>) => {
    startTransition(async () => {
      try {
        const response = await api.post('/intentions', data)
        toast.success(response.data?.message || 'Intenção enviada com sucesso!')
        form.reset()
      } catch (error: any) {
        const customMessage =
          (error?.response?.data?.message as string) ||
          'Erro ao enviar intenção. Tente novamente.'
        toast.error(customMessage)
      }
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-mail</FormLabel>
              <FormControl>
                <Input type="email" placeholder="john.doe@me.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="business"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Empresa</FormLabel>
              <FormControl>
                <Input placeholder="Acme Inc" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Por que voce deseja participar ?</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Descreva por que deseja participar"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          className="w-full cursor-pointer"
          type="submit"
          disabled={isPending}
        >
          {isPending && <Spinner />}
          Enviar
        </Button>
      </form>
    </Form>
  )
}
