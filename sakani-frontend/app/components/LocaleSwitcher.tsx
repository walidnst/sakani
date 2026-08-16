'use client'

import { useLocale } from 'next-intl'
import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { setLocale } from '@/app/actions/locale'

export default function LocaleSwitcher() {
  const locale = useLocale()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleChange = (newLocale: 'fr' | 'ar') => {
    startTransition(async () => {
      await setLocale(newLocale)
      router.refresh()
    })
  }

  return (
    <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-0.5">
      <button
        onClick={() => handleChange('fr')}
        disabled={isPending}
        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
          locale === 'fr' ? 'bg-[#2563EB] text-white' : 'text-gray-500 hover:bg-gray-50'
        }`}
      >
        FR
      </button>
      <button
        onClick={() => handleChange('ar')}
        disabled={isPending}
        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
          locale === 'ar' ? 'bg-[#2563EB] text-white' : 'text-gray-500 hover:bg-gray-50'
        }`}
      >
        AR
      </button>
    </div>
  )
}