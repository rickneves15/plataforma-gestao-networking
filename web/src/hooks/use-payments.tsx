'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { api } from '~/lib/api'
import type { Payment } from '~/schemas/payment'

const ENDPOINT = '/payments'

export function usePayments() {
  const queryClient = useQueryClient()

  // Query: fetch all payments
  const { data: payments = [], ...queryResult } = useQuery({
    queryKey: ['payments'],
    queryFn: async () => {
      const response = await api.get(ENDPOINT)
      return response.data.payments as Payment[]
    },
  })

  // Mutation: Mark payment as paid
  const payMutation = useMutation({
    mutationFn: async (paymentId: string) => {
      const response = await api.patch(`${ENDPOINT}/${paymentId}/pay`)
      return response.data
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['payments'] })
    },
  })

  // List all payments (for convenience API, like useMembers)
  const list = useCallback(() => payments, [payments])

  // Pay a payment by id (delegates to the mutation)
  const pay = useCallback(
    async (paymentId: string) => {
      return payMutation.mutateAsync(paymentId)
    },
    [payMutation],
  )

  return {
    list,
    payments,
    pay,
    isLoading: queryResult.isLoading,
    isError: queryResult.isError,
    error: queryResult.error,
  }
}
