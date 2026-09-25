// src/auth/AuthContext.tsx
import { useEffect, useState, useCallback, type ReactNode } from 'react'
import { getSession, signOut } from '../api/auth'
import { AuthContext, type Profile } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(async () => {
    setSession(null)
    setProfile(null)
    await signOut()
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
    <AuthContext.Provider value={{ session, profile, loading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
