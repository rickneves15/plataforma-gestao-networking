'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '~/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '~/components/ui/form'
import { Spinner } from '~/components/ui/spinner'
import { Textarea } from '~/components/ui/textarea'
import { api } from '~/lib/api'

const thankYouSchema = z.object({
  message: z.string().min(1, { message: 'Mensagem obrigatória' }).max(1000),
})

type ThankYouFormType = z.infer<typeof thankYouSchema>

export function ThankYouForm() {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const params = useParams()

  const referralId = params?.referralId as string | undefined

  const form = useForm<ThankYouFormType>({
    resolver: zodResolver(thankYouSchema),
    defaultValues: {
      message: '',
    },
  })

  useEffect(() => {
    if (!referralId) {
      toast.error('Indicação não encontrado.', {
        onAutoClose: () => {
          router.replace('/dashboard/referrals')
        },
      })
    }
  }, [referralId, router])

  const onSubmit = (data: ThankYouFormType) => {
    if (!referralId) {
      toast.error('Indicação não encontrado.')
      return
    }

    startTransition(async () => {
      try {
        await api.post('/thanks', {
          referralId,
          message: data.message,
        })
        toast.success('Agradecimento enviado com sucesso!')
        form.reset()
        router.replace('/dashboard/referrals')
      } catch (err: any) {
        if (err.response?.data?.message) {
          toast.error(err.response.data.message)
        } else {
          toast.error('Erro ao enviar agradecimento.')
        }
      }
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8 max-w-md mx-auto"
      >
        <h2 className="text-2xl font-semibold mb-2">Enviar agradecimento</h2>
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mensagem</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Escreva seu agradecimento..."
                  maxLength={1000}
                  className="resize-none"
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
          Enviar agradecimento
        </Button>
      </form>
    </Form>
  )
}
