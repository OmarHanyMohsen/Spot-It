'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { postReview, readReviews } from './review-actions'

export default function Reviews({ language, signedIn, onSignIn }: { language: 'ar' | 'en'; signedIn: boolean; onSignIn: () => void }) {
  const say = (en: string, ar: string) => language === 'ar' ? ar : en
  const [result, setResult] = useState<Awaited<ReturnType<typeof readReviews>> | null>(null)
  const [page, setPage] = useState(1)
  const [rating, setRating] = useState(5)
  const [body, setBody] = useState('')
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')
  const request = useRef(0)
  const load = useCallback(async (next: number) => {
    const id = ++request.current
    setResult(null)
    setPage(next)
    const data = await readReviews(next).catch(() => ({ ok: false as const }))
    if (request.current === id) setResult(data)
  }, [])

  useEffect(() => { void load(1) }, [load])

  const submit = async () => {
    setPending(true)
    setStatus('')
    const outcome = await postReview({ rating, body }).catch(() => 'error')
    setStatus(outcome)
    if (outcome === 'saved') {
      setBody('')
      await load(1)
    }
    setPending(false)
  }

  const field = 'min-h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--white)] p-3 text-base'
  return (
    <section id="reviews" className="mx-auto max-w-[1240px] px-5 py-16 sm:px-7 sm:py-24">
      <div className="section-heading">
        <div>
          <div className="eyebrow">{say('THE SPOT IT COMMUNITY', 'مجتمع سبوت إت')}</div>
          <h2>{say('Traveler reviews', 'تقييمات المسافرين')}</h2>
          <p>{say('Read what other travelers shared about planning with Spot It, or add your own experience.', 'اقرأ تجارب المسافرين مع سبوت إت، أو شارك تجربتك الخاصة.')}</p>
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid min-w-0 gap-3">
          {!result ? <p role="status">{say('Loading reviews…', 'جارٍ تحميل التقييمات…')}</p> : !result.ok ? (
            <div role="status"><p>{say('Reviews couldn’t be loaded.', 'تعذّر تحميل التقييمات.')}</p><button className="outline-button mt-3" onClick={() => void load(page)} type="button">{say('Try again', 'حاول مجددًا')}</button></div>
          ) : (
            <>
              <p className="text-sm text-[var(--muted)]" aria-live="polite">{say(`${result.total} ${result.total === 1 ? 'review' : 'reviews'}`, `${result.total} من التقييمات`)}</p>
              {result.reviews.length === 0 && <p>{say('No reviews yet. Be the first to share your experience.', 'لا توجد تقييمات بعد. كن أول من يشارك تجربته.')}</p>}
              {result.reviews.map((review) => (
                <article key={review.id} className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--white)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong dir="auto">{review.authorName}</strong>
                    <span className="text-sm font-bold" aria-label={say(`${review.rating} out of 5 stars`, `${review.rating} من ٥ نجوم`)}>★ {review.rating}/5</span>
                  </div>
                  <time className="text-sm text-[var(--muted)]" dateTime={review.createdAt}>{new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en', { dateStyle: 'medium' }).format(new Date(review.createdAt))}</time>
                  <p className="mt-3 whitespace-pre-wrap wrap-anywhere text-base" dir="auto">{review.body}</p>
                </article>
              ))}
              {(page > 1 || result.hasNext) && (
                <div className="flex flex-wrap gap-2">
                  {page > 1 && <button className="outline-button" type="button" onClick={() => void load(page - 1)}>{say('Previous page', 'الصفحة السابقة')}</button>}
                  {result.hasNext && <button className="outline-button" type="button" onClick={() => void load(page + 1)}>{say('Next page', 'الصفحة التالية')}</button>}
                </div>
              )}
            </>
          )}
        </div>
        <div className="grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--white)] p-5 sm:p-6">
          <h3 className="text-xl font-bold">{say('Leave a review', 'اكتب تقييمًا')}</h3>
          {signedIn ? (
            <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); void submit() }}>
              <label className="grid gap-2 text-sm font-semibold">{say('Rating', 'التقييم')}
                <select className={field} value={rating} onChange={(event) => setRating(Number(event.target.value))}>
                  {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold">{say('Your review', 'تقييمك')}
                <textarea className={field} dir="auto" rows={4} required minLength={10} maxLength={1000} value={body} onChange={(event) => setBody(event.target.value)} />
              </label>
              <p className="text-sm text-[var(--muted)]">{say('Your first name, rating, and review will be public. Please don’t include private details.', 'سيظهر اسمك الأول وتقييمك وتعليقك للجميع. لا تكتب معلومات خاصة.')}</p>
              <button className="primary-button" disabled={pending} type="submit">{pending ? say('Posting…', 'جارٍ النشر…') : say('Post review', 'انشر التقييم')}</button>
              <p role="status" className="text-sm">{status === 'saved' ? say('Your review was posted.', 'تم نشر تقييمك.') : status === 'invalid' ? say('Write a review between 10 and 1,000 characters.', 'اكتب تقييمًا يتراوح بين ١٠ و١٠٠٠ حرف.') : status === 'signed-out' ? say('Your session ended. Sign in again to post.', 'انتهت جلستك. سجّل الدخول مجددًا للنشر.') : status ? say('Your review wasn’t posted. Please try again.', 'لم يُنشر تقييمك. حاول مرة أخرى.') : ''}</p>
            </form>
          ) : (
            <>
              <p className="text-sm">{say('Anyone can read reviews. Sign in or create an account to post one.', 'يمكن للجميع قراءة التقييمات. سجّل الدخول أو أنشئ حسابًا لكتابة تقييم.')}</p>
              <button type="button" className="primary-button" onClick={onSignIn}>{say('Sign in or create an account', 'سجّل الدخول أو أنشئ حسابًا')}</button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
