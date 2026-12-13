// src/auth/AuthContext.tsx
import { useEffect, useState, useCallback, type ReactNode } from 'react'
import { getSession, signIn, signOut } from '../api/auth'
import { AuthContext, type Profile, type Session } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const login = useCallback(async (email: string, password: string) => {
    const data = await signIn(email, password)
    setSession(data.user)
    setProfile(data.profile)
  }, [])

  const logout = useCallback(async () => {
    setSession(null)
    setProfile(null)
    await signOut()
  }, [])

  // Apply the profile returned by an edit, so the shell updates without an
  // extra request (and without racing the auth rate limiter).
  const updateProfile = useCallback((next: Profile) => {
    setProfile(next)
  }, [])

  useEffect(() => {
    getSession().then((data) => {
      if (data) {
        setSession(data.user)
        setProfile(data.profile)
      }
      setLoading(false)
    })
  }, [])

  return (
    <AuthContext.Provider value={{ session, profile, loading, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}
