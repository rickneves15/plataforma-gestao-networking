import axios from 'axios'
import { useAuthStore } from '~/store/use-auth-store'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api'

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
