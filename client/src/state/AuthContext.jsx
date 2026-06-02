import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'

const AuthContext = createContext(null)

function storageFor(rememberMe) {
  return rememberMe ? localStorage : sessionStorage
}

const ACCESS_TOKEN_KEY = 'tripgo_access_token'
const USER_KEY = 'tripgo_user'
const REMEMBER_KEY = 'tripgo_remember'

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(true)
  const [accessToken, setAccessToken] = useState(null)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const remember = localStorage.getItem(REMEMBER_KEY) === '1'
    const store = storageFor(remember)
    const token = store.getItem(ACCESS_TOKEN_KEY)
    const rawUser = store.getItem(USER_KEY)
    setAccessToken(token || null)
    setUser(rawUser ? JSON.parse(rawUser) : null)
    setLoading(false)
  }, [])

  useEffect(() => {
    api.setAccessToken(accessToken)
  }, [accessToken])

  const value = useMemo(() => {
    async function login({ email, password, rememberMe }) {
      const res = await api.post('/auth/login', { email, password, rememberMe })
      const store = storageFor(Boolean(rememberMe))
      // Clear the other storage to avoid token confusion.
      sessionStorage.removeItem(ACCESS_TOKEN_KEY)
      sessionStorage.removeItem(USER_KEY)
      localStorage.removeItem(ACCESS_TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      localStorage.setItem(REMEMBER_KEY, rememberMe ? '1' : '0')

      store.setItem(ACCESS_TOKEN_KEY, res.accessToken)
      store.setItem(USER_KEY, JSON.stringify(res.user))
      setAccessToken(res.accessToken)
      setUser(res.user)
      toast.success('Welcome back!')
      return res.user
    }

    async function register({ name, email, password, confirmPassword }) {
      const res = await api.post('/auth/register', { name, email, password, confirmPassword })
      toast.success(res.message || 'Registered. Please verify your email.')
      return res
    }

    async function verifyEmail({ email, token }) {
      const res = await api.post('/auth/verify-email', { email, token })
      toast.success(res.message || 'Email verified')
      return res
    }

    async function forgotPassword({ email }) {
      const res = await api.post('/auth/forgot-password', { email })
      toast.success(res.message || 'If that email exists, a reset link has been sent.')
      return res
    }

    async function resetPassword({ email, token, password, confirmPassword }) {
      const res = await api.post('/auth/reset-password', { email, token, password, confirmPassword })
      toast.success(res.message || 'Password reset successful')
      return res
    }

    async function logout() {
      try {
        await api.post('/auth/logout', {})
      } catch {
        // ignore
      }
      sessionStorage.removeItem(ACCESS_TOKEN_KEY)
      sessionStorage.removeItem(USER_KEY)
      localStorage.removeItem(ACCESS_TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      setAccessToken(null)
      setUser(null)
      toast.success('Logged out')
    }

    async function refresh() {
      const res = await api.post('/auth/refresh', {})
      const remember = localStorage.getItem(REMEMBER_KEY) === '1'
      const store = storageFor(remember)
      store.setItem(ACCESS_TOKEN_KEY, res.accessToken)
      store.setItem(USER_KEY, JSON.stringify(res.user))
      setAccessToken(res.accessToken)
      setUser(res.user)
      return res
    }

    async function loadMe() {
      const res = await api.get('/users/me')
      const remember = localStorage.getItem(REMEMBER_KEY) === '1'
      const store = storageFor(remember)
      store.setItem(USER_KEY, JSON.stringify(res.user))
      setUser(res.user)
      return res.user
    }

    async function updateProfile(payload) {
      const res = await api.put('/users/me', payload)
      const remember = localStorage.getItem(REMEMBER_KEY) === '1'
      const store = storageFor(remember)
      store.setItem(USER_KEY, JSON.stringify(res.user))
      setUser(res.user)
      toast.success(res.message || 'Profile updated')
      return res.user
    }

    async function changePassword(payload) {
      const res = await api.put('/users/me/password', payload)
      toast.success(res.message || 'Password changed')
      await logout()
      return res
    }

    async function uploadAvatar(file) {
      const form = new FormData()
      form.append('avatar', file)
      const res = await api.postForm('/users/me/avatar', form)
      const remember = localStorage.getItem(REMEMBER_KEY) === '1'
      const store = storageFor(remember)
      store.setItem(USER_KEY, JSON.stringify(res.user))
      setUser(res.user)
      toast.success(res.message || 'Avatar updated')
      return res.user
    }

    return {
      loading,
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      login,
      register,
      verifyEmail,
      forgotPassword,
      resetPassword,
      logout,
      refresh,
      loadMe,
      updateProfile,
      changePassword,
      uploadAvatar,
    }
  }, [accessToken, loading, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

