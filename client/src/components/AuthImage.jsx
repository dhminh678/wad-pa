import { useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth.js'
import '../styles/auth-image.css'

/**
 * An <img> for protected API images (uploaded previews: /api/bookings/:id/photos/:photoId/file).
 * <img src> cannot send the Authorization header, so the image is loaded with fetch and the
 * token, then shown from a blob: URL that is released when the image changes or unmounts.
 * Public files (/assets/images/…, blob:, data:) are shown directly.
 *
 *   <AuthImage src={photo.url} alt={photo.title} className="ops-preview" />
 */
export default function AuthImage({ src, alt, className, loading, width, height }) {
  const { token, expireSession } = useAuth()
  const isProtected = typeof src === 'string' && src.startsWith('/api/')
  const [state, setState] = useState({ src: null, url: null, failed: false })

  useEffect(() => {
    if (!isProtected) return undefined
    const controller = new AbortController()
    let objectUrl = null

    fetch(src, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401 && token) expireSession()
        const type = response.headers.get('content-type') || ''
        if (!response.ok || !type.startsWith('image/')) throw new Error(`HTTP ${response.status}`)
        objectUrl = URL.createObjectURL(await response.blob())
        setState({ src, url: objectUrl, failed: false })
      })
      .catch((error) => {
        if (error?.name !== 'AbortError') setState({ src, url: null, failed: true })
      })

    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [src, isProtected, token, expireSession])

  if (!isProtected) {
    return <img src={src} alt={alt} className={className} loading={loading} width={width} height={height} />
  }

  const current = state.src === src ? state : { url: null, failed: false }
  if (current.failed) {
    return (
      <span className={`auth-image auth-image--failed ${className || ''}`} role="img" aria-label={`${alt} (chưa tải được ảnh)`}>
        Chưa tải được ảnh
      </span>
    )
  }
  if (!current.url) {
    return (
      <span className={`auth-image auth-image--loading ${className || ''}`} role="img" aria-label={`${alt} (đang tải)`} aria-busy="true">
        Đang tải ảnh…
      </span>
    )
  }
  return <img src={current.url} alt={alt} className={className} width={width} height={height} />
}
