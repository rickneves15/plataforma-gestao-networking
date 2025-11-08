'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { api } from '~/lib/api'
import type { Referral } from '~/schemas/referrals'

const ENDPOINT = '/referrals'

export function useReferrals() {
  const queryClient = useQueryClient()

  // Query: fetch all referrals
  const { data: referrals = [], ...queryResult } = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      const response = await api.get(ENDPOINT)
      return response.data
    },
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: async ({
      toUserId,
      description,
    }: {
      toUserId: string
      description: string
    }) => {
      const response = await api.post<Referral>(`${ENDPOINT}`, {
        toUserId,
        description,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] })
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await api.patch<Referral>(`${ENDPOINT}/${id}/status`, {
        status,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] })
    },
  })

  const listReceived = useCallback(() => referrals.received || [], [referrals])

  const listSent = useCallback(() => referrals.sent || [], [referrals])

  const create = async ({
    toUserId,
    description,
  }: {
    toUserId: string
    description: string
  }) => {
    return await createMutation.mutateAsync({ toUserId, description })
  }

  const updateStatus = useCallback(
    async ({ id, status }: { id: string; status: string }) => {
      await updateStatusMutation.mutateAsync({ id, status })
    },
    [updateStatusMutation],
  )

  return {
    listReceived,
    listSent,
    create,
    updateStatus,
    isLoading: queryResult.isLoading,
    isError: queryResult.isError,
    error: queryResult.error,
    createIsStatus: createMutation.status,
    updateStatusStatus: updateStatusMutation.status,
  }
}
