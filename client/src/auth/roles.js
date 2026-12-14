export const ROLE_HOME_PATHS = Object.freeze({
  customer: '/',
  admin: '/studio',
  staff: '/staff',
  superadmin: '/superadmin',
})

export const ROLE_LABELS = Object.freeze({
  customer: 'Khách hàng',
  admin: 'Quản trị studio',
  staff: 'Nhân viên studio',
  superadmin: 'Quản trị hệ thống',
})

export function getRoleHomePath(role) {
  return ROLE_HOME_PATHS[role] || '/'
}

/**
 * Where to go after signing in: back to the page that sent the user to /login (with its query,
 * e.g. the vnp_* parameters of the payment result) when their role may open it, else their home.
 * LoginPage and LoginRoute must agree on this, or the second redirect wins.
 */
export function pathAfterLogin(user, previousLocation) {
  const requestedPath = previousLocation?.pathname
  if (requestedPath && roleCanVisitPath(user.role, requestedPath)) {
    return `${requestedPath}${previousLocation.search || ''}${previousLocation.hash || ''}`
  }
  return getRoleHomePath(user.role)
}

export function roleCanVisitPath(role, pathname) {
  if (pathname === '/') return role === 'customer'
  if (pathname === '/studio' || pathname.startsWith('/studio/')) return role === 'admin'
  if (pathname === '/bookings' || pathname.startsWith('/bookings/')) return role === 'customer'
  if (pathname === '/thanh-toan/ket-qua') return role === 'customer'
  if (pathname === '/staff' || pathname.startsWith('/staff/')) return role === 'staff'
  if (pathname === '/superadmin' || pathname.startsWith('/superadmin/')) return role === 'superadmin'
  return false
}
