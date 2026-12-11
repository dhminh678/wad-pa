// Builds the Express app: shared middleware + every module router.
// ONLY Tuấn edits this file (PhanCongPA4 §2). Module owners work inside their own routers.
//
// Mount map (requireAuth is applied HERE for every protected prefix, so each protected
// endpoint answers 401 before anything else; routers add requireRole(...) per route):
//   /api/auth           auth/routes.js           (public login; logout adds requireAuth)
//   /api/catalogue      catalogue/routes.js      (public)
//   /api/admin          admin/routes.js          requireAuth
//   /api/conversations  conversations/routes.js  requireAuth
//   /api/clash-check    scheduling/routes.js     requireAuth
//   /api/staff          jobs/routes.js           requireAuth
//   /api/bookings       bookings, payments, fulfilment, uploads routers (in that order), requireAuth
import express from 'express'
import { config } from './config.js'
import { requireAuth } from './auth/middleware.js'
import { router as authRouter } from './auth/routes.js'
import { router as catalogueRouter } from './catalogue/routes.js'
import { router as adminRouter } from './admin/routes.js'
import { router as conversationsRouter } from './conversations/routes.js'
import { router as schedulingRouter } from './scheduling/routes.js'
import { router as jobsRouter } from './jobs/routes.js'
import { router as bookingsRouter } from './bookings/routes.js'
import { router as paymentsRouter } from './payments/routes.js'
import { router as fulfilmentRouter } from './fulfilment/routes.js'
import { router as uploadsRouter } from './uploads/routes.js'
import { errorHandler, notFoundHandler } from './http/errorHandler.js'

// S3 — no `cors` package. CORS_ORIGIN empty → no CORS header at all (the built client
// reaches /api through the same origin). CORS_ORIGIN set → only that exact origin is echoed
// (never "*", never the caller's origin) and only its preflight is answered, before requireAuth.
const CORS_METHODS = 'GET, POST, PUT, PATCH, DELETE'
const CORS_HEADERS = 'Authorization, Content-Type'

function corsExactOrigin(req, res, next) {
  if (!config.corsOrigin) return next()
  res.vary('Origin')
  if (req.get('Origin') !== config.corsOrigin) return next()
  res.set('Access-Control-Allow-Origin', config.corsOrigin)
  if (req.method === 'OPTIONS' && req.get('Access-Control-Request-Method')) {
    res.set('Access-Control-Allow-Methods', CORS_METHODS)
    res.set('Access-Control-Allow-Headers', CORS_HEADERS)
    res.set('Access-Control-Max-Age', '600')
    return res.status(204).end()
  }
  next()
}

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.set('query parser', 'simple')
  app.set('trust proxy', false)

  app.use(corsExactOrigin)
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff')
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.use(express.json({ limit: '100kb', strict: true }))

  app.use('/api/auth', authRouter)
  app.use('/api/catalogue', catalogueRouter)
  app.use('/api/admin', requireAuth, adminRouter)
  app.use('/api/conversations', requireAuth, conversationsRouter)
  app.use('/api/clash-check', requireAuth, schedulingRouter)
  app.use('/api/staff', requireAuth, jobsRouter)
  app.use('/api/bookings', requireAuth, bookingsRouter, paymentsRouter, fulfilmentRouter, uploadsRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
