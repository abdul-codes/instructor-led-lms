// src/auth/AuthContext.tsx
import { useEffect, useState, useCallback, type ReactNode } from 'react'
import { getSession, onAuthStateChange, getMyProfile, signOut } from '../api/auth'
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
    getSession().then(async (session) => {
      setSession(session)
      if (session?.user) {
        const profileData = await getMyProfile(session.user.id)
        setProfile(profileData)
      }
      setLoading(false)
    })

    const unsubscribe = onAuthStateChange(async (_event, session) => {
      setSession(session)
      if (session?.user) {
        const profileData = await getMyProfile(session.user.id)
        setProfile(profileData)
      } else {
        setProfile(null)
      }
    })

    return unsubscribe
  }, [])

  return (
    <AuthContext.Provider value={{ session, profile, loading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
