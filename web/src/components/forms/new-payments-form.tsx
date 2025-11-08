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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Spinner } from '~/components/ui/spinner'
import { useMembers } from '~/hooks/use-members'
import { api } from '~/lib/api'
import { type NewPaymentType, newPaymentSchema } from '~/schemas/new-payment'
import { Role, type User } from '~/schemas/user.schema'
import { useAuthStore } from '~/store/use-auth-store'

export function NewPaymentsForm() {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const { user } = useAuthStore()
  const { list } = useMembers()

  const members: User[] = list()

  const form = useForm<NewPaymentType>({
    resolver: zodResolver(newPaymentSchema),
    defaultValues: {
      memberId: '',
      amount: '',
      dueDate: '',
    },
  })

  const onSubmit = (values: NewPaymentType) => {
    startTransition(async () => {
      try {
        await api.post('/payments', {
          memberId: values.memberId,
          amount: Number(values.amount),
          dueDate: new Date(values.dueDate),
        })
        toast.success('Cobrança criada com sucesso!')
        form.reset()
        router.replace('/dashboard/members')
      } catch (error: any) {
        const message =
          error?.response?.data?.message ||
          'Erro ao criar cobrança. Tente novamente.'
        toast.error(message)
      }
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8 max-w-md mx-auto"
      >
        <FormField
          control={form.control}
          name="memberId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Membros</FormLabel>
              <FormControl>
                <Select onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione um membro" />
                  </SelectTrigger>
                  <SelectContent>
                    {members?.map(member => {
                      if (member.id === user?.id && member?.role === Role.ADMIN)
                        return null
                      return (
                        <SelectItem key={member.id} value={member.id}>
                          {member.name}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valor</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  prefix="R$"
                  placeholder="Digite o valor da cobrança"
                  {...field}
                  onChange={e => field.onChange(e.target.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data de vencimento</FormLabel>
              <FormControl>
                <Input
                  type="datetime-local"
                  {...field}
                  onChange={e => field.onChange(e.target.value)}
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
          Criar cobrança
        </Button>
      </form>
    </Form>
  )
}
