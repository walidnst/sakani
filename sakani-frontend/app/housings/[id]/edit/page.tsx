'use client'

import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Navbar from '@/app/dashboard/components/Navbar'
import HousingForm from '@/app/housings/components/HousingForm'
import api from '@/lib/axios'
import { Housing } from '@/lib/types'

export default function EditHousingPage() {
  const { id } = useParams()
  const t = useTranslations('housingForm')

  const { data: housing, isLoading } = useQuery<Housing>({
    queryKey: ['housing', id],
    queryFn: async () => {
      const res = await api.get(`/housing/${id}/`)
      return res.data
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-64 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!housing) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-8">
          <p className="text-gray-500">Annonce introuvable.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href={`/housings/${id}`}>
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('editTitle')}</h1>
            <p className="text-gray-400 text-sm">{t('editSubtitle')}</p>
          </div>
        </div>

        <HousingForm mode="edit" initialData={housing} housingId={id} />
      </div>
    </div>
  )
}