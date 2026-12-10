// /api/catalogue — public catalogue (docs/api/02-catalogue.md). Owner: Tuấn (T5).
// Mounted at /api/catalogue without requireAuth. Everything comes from the database seed;
// `position` keeps the contract's order even after a row is edited.
import { Router } from 'express'
import { pool } from '../db/pool.js'

export const router = Router()

export async function readCatalogue(db) {
  const [services, packages, extras, photos, reviews] = await Promise.all([
    db.query('SELECT id, name, from_price FROM services ORDER BY position, id'),
    db.query(
      `SELECT id, service_id, name, shoot_minutes, edited_photos, price, pricing,
              min_headcount, max_headcount, includes_makeup
         FROM packages ORDER BY position, id`,
    ),
    db.query('SELECT id, name, price FROM extras ORDER BY position, id'),
    db.query('SELECT id, alt, url FROM sample_photos ORDER BY position, id'),
    db.query('SELECT id, customer_name, rating, comment FROM reviews ORDER BY position, id'),
  ])
  return {
    services: services.rows.map((row) => ({ id: row.id, name: row.name, fromPrice: row.from_price })),
    packages: packages.rows.map((row) => ({
      id: row.id,
      serviceId: row.service_id,
      name: row.name,
      shootHours: row.shoot_minutes / 60,
      editedPhotos: row.edited_photos,
      price: row.price,
      pricing: row.pricing,
      minHeadcount: row.min_headcount,
      maxHeadcount: row.max_headcount,
      includesMakeup: row.includes_makeup,
    })),
    extras: extras.rows.map((row) => ({ id: row.id, name: row.name, price: row.price })),
    photos: photos.rows.map((row) => ({ id: row.id, alt: row.alt, url: row.url })),
    reviews: reviews.rows.map((row) => ({ id: row.id, customerName: row.customer_name, rating: row.rating, comment: row.comment })),
  }
}

router.get('/', async (req, res) => {
  res.json(await readCatalogue(pool))
})
