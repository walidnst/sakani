'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Navbar from '@/app/dashboard/components/Navbar'
import RoommateForm from '@/app/roommates/components/RoommateForm'

export default function CreateRoommatePage() {
  const t = useTranslations('roommateForm')

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/roommates">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('createTitle')}</h1>
            <p className="text-gray-400 text-sm">{t('createSubtitle')}</p>
          </div>
        </div>

        <RoommateForm mode="create" />
      </div>
    </div>
  )
}