'use server'

import { cookies } from 'next/headers'

export async function setLocale(locale: 'fr' | 'ar') {
  const cookieStore = await cookies()
  cookieStore.set('locale', locale)
}