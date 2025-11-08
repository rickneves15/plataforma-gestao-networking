'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { api } from '~/lib/api'

const ENDPOINT = '/meetings'

export function useMeetings() {
  const queryClient = useQueryClient()

  // Query: fetch all meetings
  const { data: meetings = [], ...queryResult } = useQuery({
    queryKey: ['meetings'],
    queryFn: async () => {
      const response = await api.get(ENDPOINT)
      return response.data.meetings
    },
  })

  // Mutation: create a new meeting (ADMIN only)
  const createMutation = useMutation({
    mutationFn: async ({
      type,
      date,
      description,
    }: {
      type: 'group' | 'one_on_one'
      date: string
      description: string
    }) => {
      const response = await api.post(`${ENDPOINT}`, {
        type,
        date,
        description,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] })
    },
  })

  // Mutation: check-in to a meeting (mark presence)
  const checkInMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.post(`${ENDPOINT}/${id}/check-in`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] })
    },
  })

  // Memoized functions
  const list = useCallback(() => meetings, [meetings])

  const create = useCallback(
    ({
      type,
      date,
      description,
    }: {
      type: 'group' | 'one_on_one'
      date: string
      description: string
    }) => {
      createMutation.mutate({ type, date, description })
    },
    [createMutation],
  )

  const checkIn = useCallback(
    (id: string) => {
      checkInMutation.mutate(id)
    },
    [checkInMutation],
  )

  return {
    list,
    create,
    checkIn,
    isLoading: queryResult.isLoading,
    isError: queryResult.isError,
    error: queryResult.error,

    createStatus: createMutation.status,
    checkInStatus: checkInMutation.status,
  }
}
