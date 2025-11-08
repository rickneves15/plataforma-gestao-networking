'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { api } from '~/lib/api'
import type { Intention } from '~/schemas/intension.schema'

const ENDPOINT = '/intentions'

export function useIntentions() {
  const queryClient = useQueryClient()

  // Query: fetch all intentions
  const { data: intentions = [], ...queryResult } = useQuery({
    queryKey: ['intentions'],
    queryFn: async () => {
      const response = await api.get(ENDPOINT)
      return response.data.intentions
    },
  })

  // Mutations
  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.patch<Intention>(`${ENDPOINT}/${id}/approve`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intentions'] })
    },
  })

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.patch<Intention>(`${ENDPOINT}/${id}/reject`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intentions'] })
    },
  })

  const list = useCallback(() => intentions, [intentions])

  const approve = useCallback(
    (id: string) => {
      approveMutation.mutate(id)
    },
    [approveMutation],
  )

  const reject = useCallback(
    (id: string) => {
      rejectMutation.mutate(id)
    },
    [rejectMutation],
  )

  return {
    list,
    approve,
    reject,
    isLoading: queryResult.isLoading,
    isError: queryResult.isError,
    error: queryResult.error,
    approveStatus: approveMutation.status,
    rejectStatus: rejectMutation.status,
  }
}
