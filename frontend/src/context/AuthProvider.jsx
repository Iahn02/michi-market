import { useCallback, useEffect, useMemo, useState } from 'react'
import { clearToken, getMe, getToken, loginUser, SESSION_EXPIRED, setToken } from '../services/api'
import { AuthContext } from './contexts'

export default function AuthProvider ({ children }) {
  const [user, setUser] = useState(null)
  // Mientras se recupera una sesión guardada no se decide ninguna redirección
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
  }, [])

  const login = useCallback(async (credentials) => {
    const session = await loginUser(credentials)
    setToken(session.token)
    setUser(session.user)
  }, [])

  useEffect(() => {
    if (!getToken()) return
    getMe()
      .then(setUser)
      .catch(clearToken)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED, logout)
    return () => window.removeEventListener(SESSION_EXPIRED, logout)
  }, [logout])

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
