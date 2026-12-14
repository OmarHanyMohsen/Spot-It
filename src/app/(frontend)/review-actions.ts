'use server'

import config from '@payload-config'
import { getPayload } from 'payload'
import { appAuth } from '@/lib/app-auth'

export async function readReviews(page: number) {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'trip-reviews', overrideAccess: false, depth: 0, sort: '-createdAt',
      page: Number.isSafeInteger(page) && page > 0 ? Math.min(page, 10000) : 1, limit: 6,
      select: { authorName: true, body: true, rating: true, createdAt: true },
    })
    return { ok: true as const, reviews: result.docs, total: result.totalDocs, hasNext: result.hasNextPage }
  } catch {
    return { ok: false as const }
  }
}

export async function postReview(input: { rating: number; body: string }) {
  const rating = input?.rating
  const body = typeof input?.body === 'string' ? input.body.trim() : ''
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || body.length < 10 || body.length > 1000) return 'invalid'
  try {
    const user = await appAuth.currentUser()
    if (!user) return 'signed-out'
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'trip-reviews', overrideAccess: false, user: { ...user, collection: 'users' } as never,
      depth: 0, data: { rating, body, author: user.id as never, authorName: user.name.trim().split(/\s+/)[0] },
    })
    return 'saved'
  } catch {
    return 'error'
  }
}
