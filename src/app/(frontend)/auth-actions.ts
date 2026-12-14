'use server'

import config from '@payload-config'
import { getPayload } from 'payload'
import { appAuth, type AppUserView } from '@/lib/app-auth'

type ActionResult =
  | { ok: true; user: AppUserView }
  | { ok: false; message: string; field?: string }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function cleanText(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

export async function signupAction(input: {
  name: string
  email: string
  password: string
  confirmPassword: string
  travelerType: 'egyptian' | 'foreigner'
  country?: string
  language?: 'en' | 'ar'
}): Promise<ActionResult> {
  const name = cleanText(input.name, 80)
  const email = cleanText(input.email, 160).toLowerCase()
  const country = cleanText(input.country, 80)

  if (name.length < 2) return { ok: false, field: 'name', message: 'Enter your full name.' }
  if (!emailPattern.test(email)) return { ok: false, field: 'email', message: 'Enter a valid email address.' }
  if (typeof input.password !== 'string' || input.password.length < 8) return { ok: false, field: 'password', message: 'Use at least 8 characters.' }
  if (input.password !== input.confirmPassword) return { ok: false, field: 'confirmPassword', message: 'Passwords do not match.' }
  if (input.travelerType !== 'egyptian' && input.travelerType !== 'foreigner') {
    return { ok: false, message: 'Choose a traveler type.' }
  }
  if (input.travelerType === 'foreigner' && !country) {
    return { ok: false, field: 'country', message: 'Tell us your home country.' }
  }

  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'users',
      data: {
        country: input.travelerType === 'foreigner' ? country : 'Egypt',
        email,
        name,
        password: input.password,
        preferredLanguage: input.language === 'ar' ? 'ar' : 'en',
        travelerType: input.travelerType,
      },
      overrideAccess: false,
    })
    const user = await appAuth.login(email, input.password)
    return { ok: true, user }
  } catch (error) {
    const message = error instanceof Error && error.message.toLowerCase().includes('email')
      ? 'An account with this email may already exist.'
      : 'We could not create your account. Please try again.'
    return { ok: false, message }
  }
}

export async function loginAction(input: { email: string; password: string }): Promise<ActionResult> {
  const email = cleanText(input.email, 160).toLowerCase()
  if (!emailPattern.test(email) || !input.password) {
    return { ok: false, message: 'Enter your email and password.' }
  }
  try {
    return { ok: true, user: await appAuth.login(email, input.password) }
  } catch {
    return { ok: false, message: 'The email or password is incorrect.' }
  }
}

export async function setLanguageAction(language: 'en' | 'ar'): Promise<ActionResult> {
  if (language !== 'en' && language !== 'ar') return { ok: false, message: 'Choose a supported language.' }
  const user = await appAuth.currentUser()
  if (!user) return { ok: false, message: 'Please sign in again.' }

  const payload = await getPayload({ config })
  const updated = await payload.update({
    collection: 'users',
    id: user.id,
    data: { preferredLanguage: language },
    overrideAccess: false,
    user: { ...user, collection: 'users' } as never,
  })
  return { ok: true, user: { ...user, preferredLanguage: updated.preferredLanguage } }
}

export async function logoutAction() {
  await appAuth.logout()
  return { ok: true }
}
