'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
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
import { Textarea } from '~/components/ui/textarea'
import { useMembers } from '~/hooks/use-members'
import { useReferrals } from '~/hooks/use-referrals'
import { wait } from '~/lib/wait'
import {
  type CreateReferral,
  createReferralFormSchema,
} from '~/schemas/create-referral-form'
import type { User } from '~/schemas/user.schema'
import { useAuthStore } from '~/store/use-auth-store'

type NewReferralFormProps = {
  callback: () => void
}

export function NewReferralForm({ callback }: NewReferralFormProps) {
  const { user } = useAuthStore()
  const { list } = useMembers()
  const { create } = useReferrals()
  const form = useForm<CreateReferral>({
    resolver: zodResolver(createReferralFormSchema),
    defaultValues: {
      toUserId: '',
      description: '',
    },
  })

  const members: User[] = list()

  const onSubmit = async (data: CreateReferral) => {
    try {
      await create(data)
      form.reset()
      toast.success('Indicação criada com sucesso!')
      callback()
    } catch (error) {
      toast.error('Erro ao criar indicação. Tente novamente.')
    }
  }

  return (
    <Form {...form}>
      <form
        id="new-referral-form"
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8"
      >
        <FormField
          control={form.control}
          name="toUserId"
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
                      if (member.id === user?.id) return null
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Descreva o motivo da indicação"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
