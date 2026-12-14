import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, apiRequest } from '../api/apiClient.js'
import { ROLE_HOME_PATHS } from './roles.js'
import AuthContext from './authContext.js'

const SESSION_STORAGE_KEY = 'gradstudio.session'
const SESSION_EXPIRED_NOTICE = 'Phiên đăng nhập đã hết hạn hoặc không còn hợp lệ. Vui lòng đăng nhập lại.'

function forgetStoredSession() {
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Storage can be disabled by the browser.
  }
}

function readStoredSession() {
  try {
    const stored = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!stored) return null

    const session = JSON.parse(stored)
    if (session?.token && session?.user?.id && Object.hasOwn(ROLE_HOME_PATHS, session?.user?.role)) return session
  } catch {
    // Ignore unavailable storage or an invalid saved session.
  }

  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Storage can be disabled by the browser.
  }
  return null
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)
  // Why the user was signed out (shown on /login); empty after a normal sign-out.
  const [sessionNotice, setSessionNotice] = useState('')
  // The token of the session that is current now. A request that was sent with an older token
  // (for example a page still polling while the user signs out) must not expire the new state.
  const currentTokenRef = useRef(session?.token ?? null)
  useEffect(() => { currentTokenRef.current = session?.token ?? null }, [session?.token])

  // A 401 on any request made with the token: the token expired, was revoked, or the
  // server's JWT_SECRET changed. Forget the session; ProtectedRoute then sends the user to
  // /login with this notice and brings them back after signing in.
  const expireSession = useCallback(() => {
    forgetStoredSession()
    setSessionNotice(SESSION_EXPIRED_NOTICE)
    setSession(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const result = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })

    if (!result?.token || !result?.user?.id || !Object.hasOwn(ROLE_HOME_PATHS, result?.user?.role)) {
      throw new Error('Phản hồi đăng nhập không đầy đủ từ API.')
    }

    const nextSession = { token: result.token, user: result.user }
    currentTokenRef.current = nextSession.token
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession))
    } catch {
      // Keep the active session in memory if browser storage is unavailable.
    }
    setSessionNotice('')
    setSession(nextSession)
    return nextSession.user
  }, [])

  const logout = useCallback(async () => {
    const token = session?.token
    currentTokenRef.current = null
    try {
      if (token) {
        await apiRequest('/api/auth/logout', { method: 'POST', token })
      }
    } finally {
      forgetStoredSession()
      setSessionNotice('')
      setSession(null)
    }
  }, [session?.token])

  const request = useCallback(async (path, options = {}) => {
    const token = options.token ?? session?.token
    try {
      return await apiRequest(path, { ...options, token })
    } catch (error) {
      if (token && token === currentTokenRef.current && error instanceof ApiError && error.status === 401) expireSession()
      throw error
    }
  }, [session?.token, expireSession])

  const value = useMemo(() => ({
    user: session?.user ?? null,
    token: session?.token ?? null,
    isAuthenticated: Boolean(session?.token),
    sessionNotice,
    login,
    logout,
    request,
    expireSession,
  }), [session, sessionNotice, login, logout, request, expireSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
