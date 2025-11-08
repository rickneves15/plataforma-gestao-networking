'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useEffect, useTransition } from 'react'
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
import { Textarea } from '~/components/ui/textarea'
import { api } from '~/lib/api'
import { MeetingType } from '~/schemas/meeting'
import {
  type NewMeetingType,
  newMeetingSchema,
} from '~/schemas/new-meeting-form'
import { useAuthStore } from '~/store/use-auth-store'

export function NewMeetingForm() {
  const router = useRouter()
  const { user } = useAuthStore()

  const [isPending, startTransition] = useTransition()

  const form = useForm<NewMeetingType>({
    resolver: zodResolver(newMeetingSchema),
    defaultValues: {
      type: 'group',
      date: '',
      description: '',
    },
  })

  const onSubmit = (values: NewMeetingType) => {
    startTransition(async () => {
      try {
        await api.post('/meetings', values)
        toast.success('Reunião criada com sucesso!')
        form.reset()
        router.replace('/dashboard/meetings')
      } catch (error: any) {
        const message =
          error?.response?.data?.message ||
          'Erro ao criar reunião. Tente novamente.'
        toast.error(message)
      }
    })
  }

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      router.replace('/dashboard/meetings')
    }
  }, [router, user?.role])

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo da reunião</FormLabel>
              <FormControl>
                <Select onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione um membro" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={MeetingType.GROUP}>Grupo</SelectItem>
                    <SelectItem value={MeetingType.ONE_ON_ONE}>
                      Um para um
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data</FormLabel>
              <FormControl>
                <Input type="datetime-local" {...field} />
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
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Textarea placeholder="Descreva a reunião" {...field} />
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
          Criar reunião
        </Button>
      </form>
    </Form>
  )
}
