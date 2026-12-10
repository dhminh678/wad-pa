// CAT — public catalogue served from the database seed (docs/api/02-catalogue.md, TN §2.5).
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, resetDb, sql, startApp } from './helpers.js'

let app
before(async () => {
  app = await startApp()
  await resetDb()
})
after(async () => { await app?.close() })

const PACKAGE_KEYS = ['editedPhotos', 'id', 'includesMakeup', 'maxHeadcount', 'minHeadcount', 'name', 'price', 'pricing', 'serviceId', 'shootHours']

test('CAT GET /api/catalogue is public and lists the six seeded packages in contract order', async () => {
  const response = await client(app).get('/api/catalogue')
  assert.equal(response.status, 200)
  assert.match(response.headers['content-type'], /^application\/json/)
  const body = response.body
  assert.deepEqual(Object.keys(body).sort(), ['extras', 'packages', 'photos', 'reviews', 'services'])

  assert.deepEqual(body.services, [
    { id: 'svc-yearbook', name: 'Kỷ yếu lớp', fromPrice: 350000 },
    { id: 'svc-graduation', name: 'Tốt nghiệp', fromPrice: 1800000 },
    { id: 'svc-portrait', name: 'Chân dung/CV', fromPrice: 690000 },
  ])

  assert.deepEqual(body.packages.map((item) => item.id), [
    'pkg-premium', 'pkg-graduation-group', 'pkg-yearbook-class', 'pkg-yearbook-plus', 'pkg-portrait-basic', 'pkg-portrait-cv',
  ])
  for (const item of body.packages) assert.deepEqual(Object.keys(item).sort(), PACKAGE_KEYS)
  assert.deepEqual(body.packages[0], {
    id: 'pkg-premium', serviceId: 'svc-graduation', name: 'Gói Tốt nghiệp Premium', shootHours: 2, editedPhotos: 30,
    price: 1800000, pricing: 'fixed', minHeadcount: null, maxHeadcount: null, includesMakeup: true,
  })
  const byId = Object.fromEntries(body.packages.map((item) => [item.id, item]))
  assert.equal(byId['pkg-portrait-cv'].shootHours, 1.5)
  assert.deepEqual(
    [byId['pkg-yearbook-class'].pricing, byId['pkg-yearbook-class'].minHeadcount, byId['pkg-yearbook-class'].maxHeadcount],
    ['per_person', 1, 60],
  )
  for (const item of body.packages.filter((pkg) => pkg.pricing === 'fixed')) {
    assert.equal(item.minHeadcount, null)
    assert.equal(item.maxHeadcount, null)
  }

  assert.deepEqual(body.extras, [
    { id: 'extra-makeup', name: 'Makeup', price: 0 },
    { id: 'extra-costume', name: 'Thuê trang phục', price: 0 },
  ])
  assert.deepEqual(body.photos.map((photo) => photo.id), ['sample-graduation', 'sample-yearbook', 'sample-portrait'])
  for (const photo of body.photos) assert.deepEqual(Object.keys(photo).sort(), ['alt', 'id', 'url'])
  assert.equal(body.photos[0].url, '/assets/images/TotNghiep.jpg')
  assert.deepEqual(body.reviews.map((review) => review.id), ['review-1', 'review-2', 'review-3'])
  for (const review of body.reviews) assert.deepEqual(Object.keys(review).sort(), ['comment', 'customerName', 'id', 'rating'])
})

test('CAT the catalogue is read from the database, not from a list in the code', async () => {
  const before = await client(app).get('/api/catalogue')
  assert.equal(before.status, 200)
  assert.equal(before.body.packages.find((item) => item.id === 'pkg-portrait-cv').price, 990000)

  await sql(app, "UPDATE packages SET price = 1090000, name = 'Gói CV Chuyên nghiệp (mới)' WHERE id = 'pkg-portrait-cv'")
  const after = await client(app).get('/api/catalogue')
  assert.equal(after.status, 200)
  const changed = after.body.packages.find((item) => item.id === 'pkg-portrait-cv')
  assert.equal(changed.price, 1090000)
  assert.equal(changed.name, 'Gói CV Chuyên nghiệp (mới)')
})
