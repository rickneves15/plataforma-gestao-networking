'use client'

import { zodResolver } from '@hookform/resolvers/zod'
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
import { setLocalStorage } from '~/lib/local-storage'
import { type SignInType, signInSchema } from '~/schemas/sign-in-form-schema'
import { useAuthStore } from '~/store/use-auth-store'

export function SignInForm() {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const { setUser, setToken } = useAuthStore()

  const form = useForm<SignInType>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = (data: SignInType) => {
    startTransition(async () => {
      try {
        const response = await api.post('/auth/sign-in', data)
        toast.success(response.data?.message || 'Entrada efetuada com sucesso!')
        const { user, token } = response.data

        setUser(user)
        setToken(token)
        setLocalStorage('token', token)
        setLocalStorage('user', user)

        router.push('/dashboard')
        form.reset()
      } catch (error: any) {
        const customMessage =
          (error?.response?.data?.message as string) ||
          'Erro ao entrar. Verifique seu e-mail e senha e tente novamente.'
        toast.error(customMessage)
      }
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Empresa</FormLabel>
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
