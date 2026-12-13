import { createContext } from 'react'

type Profile = {
  id: string
  email: string
  fullName: string
  role: 'admin' | 'instructor' | 'student'
  centerId: string | null
  status: string
}

type Session = {
  id: string
  email: string
}

type AuthContextType = {
  session: Session | null
  profile: Profile | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (profile: Profile) => void
}

export type { Profile, Session, AuthContextType }

export const AuthContext = createContext<AuthContextType>({
  session: null,
  profile: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  updateProfile: () => {},
})
