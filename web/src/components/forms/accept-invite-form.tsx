'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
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
import { StrongPasswordInput } from '~/components/ui/strong-password'
import { api } from '~/lib/api'
import { useAuth } from '~/providers/auth-provider'
import {
  type AcceptInviteFormType,
  acceptInviteFormSchema,
} from '~/schemas/accept-invite-form.schema'
import { useAuthStore } from '~/store/use-auth-store'

export function AcceptInviteForm({ token }: { token?: string }) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const { onSignIn } = useAuth()
  const { setUser, setToken } = useAuthStore()

  const form = useForm<AcceptInviteFormType>({
    resolver: zodResolver(acceptInviteFormSchema),
    defaultValues: {
      name: '',
      email: '',
      business: '',
      password: '',
    },
  })

  const { data: intentionData, isLoading } = useQuery({
    queryKey: ['accept-invite', token],
    queryFn: async () => {
      if (!token) return
      const response = await api.get(`invites/${token}`)

      form.setValue('name', response.data.intention.name)
      form.setValue('email', response.data.intention.email)
      form.setValue('business', response.data.intention.business)

      return response.data.intention
    },
    enabled: !!token,
  })

  const onSubmit = (data: AcceptInviteFormType) => {
    startTransition(async () => {
      try {
        const response = await api.post('/invites/accept', data)
        toast.success(response.data?.message || 'Convite aceito com sucesso!')

        await onSignIn(data.email, data.password)
        form.reset()
      } catch (error: any) {
        const customMessage =
          (error?.response?.data?.message as string) ||
          'Erro ao aceitar convite. Tente novamente.'
        toast.error(customMessage)
      }
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!intentionData && !token) {
    return (
      <>
        <h2 className="mb-2 text-2xl font-bold text-destructive">
          Convite inválido
        </h2>
        <p className="text-muted-foreground">
          O token de convite é inválido ou expirou. Por favor, solicite um novo
          convite ao administrador.
        </p>
      </>
    )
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
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <StrongPasswordInput {...field} />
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
