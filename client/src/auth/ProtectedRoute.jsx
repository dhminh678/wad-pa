import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth.js'
import { getRoleHomePath } from './roles.js'

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, sessionNotice } = useAuth()
  const location = useLocation()

  if (!user) {
    // sessionNotice explains a forced sign-out (401); LoginPage shows it.
    return <Navigate
      to="/login"
      state={{ from: location, notice: sessionNotice || location.state?.authExpiredNotice || undefined }}
      replace
    />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  return children
}
