'use client'

import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { api } from '~/lib/api'

const ENDPOINT = '/users'

export function useMembers() {
  // Query: fetch all members
  const { data: members = [], ...queryResult } = useQuery({
    queryKey: ['members'],
    queryFn: async () => {
      const response = await api.get(ENDPOINT)
      return response.data.users
    },
  })

  // Query: fetch a single member by id
  const getMember = useCallback(async (id: string) => {
    const response = await api.get(`${ENDPOINT}/${id}`)
    return response.data.user
  }, [])

  const list = useCallback(() => members, [members])

  return {
    list,
    getMember,
    isLoading: queryResult.isLoading,
    isError: queryResult.isError,
    error: queryResult.error,
  }
}
