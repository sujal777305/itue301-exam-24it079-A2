import { createContext, useContext, useMemo, useState } from 'react'

const STORAGE_KEY = 'medislot-auth'

const AuthContext = createContext(null)

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { user: null, token: null, role: null }
    const parsed = JSON.parse(raw)
    return {
      user: parsed.user ?? null,
      token: parsed.token ?? null,
      role: parsed.role ?? null,
    }
  } catch {
    return { user: null, token: null, role: null }
  }
}

export function AuthProvider({ children }) {
  const stored = readStoredAuth()
  const [user, setUser] = useState(stored.user)
  const [token, setToken] = useState(stored.token)
  const [role, setRole] = useState(stored.role)

  const login = (nextUser, nextToken, nextRole) => {
    const resolvedUser = nextUser ?? null
    const resolvedToken = nextToken ?? null
    const resolvedRole = nextRole ?? nextUser?.role ?? null

    setUser(resolvedUser)
    setToken(resolvedToken)
    setRole(resolvedRole)
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        user: resolvedUser,
        token: resolvedToken,
        role: resolvedRole,
      }),
    )
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    setRole(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  const value = useMemo(
    () => ({ user, token, role, login, logout }),
    [user, token, role],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
