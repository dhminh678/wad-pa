import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth.js'

export default function useWorkspaceRequest() {
  const { request, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname, search, hash } = useLocation()
  return useCallback(async (path, options) => {
    try { return await request(path, options) }
    catch (error) {
      if (error.status === 401) {
        const notice = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
        // Keep the notice on the protected location before logout unmounts it.
        // ProtectedRoute forwards it if its redirect wins the navigation race.
        flushSync(() => navigate(`${pathname}${search}${hash}`, { replace: true, state: { authExpiredNotice: notice } }))
        try { await logout() } catch { /* logout clears the local session in finally */ }
        navigate('/login', { replace: true, state: { from: { pathname, search, hash }, notice } })
      }
      throw error
    }
  }, [request, logout, navigate, pathname, search, hash])
}
