import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

const AuthContext = createContext(null)

// status: 'loading' | 'signedOut' | 'denied' | 'admin'
// The admin check calls public.is_admin() in the database, the same function
// every Row Level Security policy uses — so what this UI shows and what the
// server allows always agree.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(null)
  const [checkError, setCheckError] = useState('')
  const userId = session?.user?.id

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) {
      setIsAdmin(null)
      return
    }
    let cancelled = false
    setIsAdmin(null)
    setCheckError('')
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (cancelled) return
      if (error) setCheckError(error.message)
      setIsAdmin(!error && data === true)
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  const status =
    session === undefined ? 'loading' : !session ? 'signedOut' : isAdmin === null ? 'loading' : isAdmin ? 'admin' : 'denied'

  const value = {
    status,
    user: session?.user ?? null,
    checkError,
    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        throw new Error(/invalid/i.test(error.message) ? 'Incorrect email or password.' : error.message)
      }
    },
    signOut: () => supabase.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
