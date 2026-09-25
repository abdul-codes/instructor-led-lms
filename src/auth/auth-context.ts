import { createContext } from 'react'

type Profile = {
  id: string
  fullName: string
  role: 'admin' | 'instructor' | 'student'
  centerId: string
  status: string
}

type AuthContextType = {
  session: any
  profile: Profile | null
  loading: boolean
  logout: () => Promise<void>
}

export type { Profile, AuthContextType }

export const AuthContext = createContext<AuthContextType>({
  session: null,
  profile: null,
  loading: true,
  logout: async () => {},
})
