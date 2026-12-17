import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../api/client'
import AuthContext from './context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  const refreshUser = useCallback(async () => {
    setStatus('loading')
    try {
      const response = await api.get('/auth/me')
      setUser(response.data.user)
      return response.data.user
    } catch {
      setUser(null)
      return null
    } finally {
      setStatus('ready')
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(refreshUser)
  }, [refreshUser])

  const login = useCallback(async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    setUser(response.data.user)
    setStatus('ready')
    return response.data.user
  }, [])

  const register = useCallback(async (details) => {
    const response = await api.post('/auth/register', details)
    setUser(response.data.user)
    setStatus('ready')
    return response.data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
      setStatus('ready')
    }
  }, [])

  const value = useMemo(() => ({ user, status, login, register, logout, refreshUser }), [
    user, status, login, register, logout, refreshUser,
  ])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
