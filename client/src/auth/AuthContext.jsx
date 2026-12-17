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

  const googleSignIn = useCallback(async (idToken, role) => {
    const response = await api.post('/auth/google', { idToken, role })
    setUser(response.data.user)
    setStatus('ready')
    return response.data.user
  }, [])

  const completeOnboarding = useCallback(async (details) => {
    const response = await api.post('/auth/onboarding', details)
    setUser(response.data.user)
    return response.data.user
  }, [])

  const uploadProfilePhoto = useCallback(async (file) => {
    const data = new FormData()
    data.append('photo', file)
    const response = await api.post('/auth/profile-photo', data, { headers: { 'Content-Type': 'multipart/form-data' } })
    return response.data.profilePhotoUrl
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
      setStatus('ready')
    }
  }, [])

  const value = useMemo(() => ({ user, status, login, register, googleSignIn, completeOnboarding, uploadProfilePhoto, logout, refreshUser }), [
    user, status, login, register, googleSignIn, completeOnboarding, uploadProfilePhoto, logout, refreshUser,
  ])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
