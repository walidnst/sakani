'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Navbar from '@/app/dashboard/components/Navbar'
import HousingForm from '@/app/housings/components/HousingForm'

export default function CreateHousingPage() {
  const t = useTranslations('housingForm')

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/housings">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('createTitle')}</h1>
            <p className="text-gray-400 text-sm">{t('createSubtitle')}</p>
          </div>
        </div>

        <HousingForm mode="create" />
      </div>
    </div>
  )
}