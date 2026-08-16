'use client'

import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Navbar from '@/app/dashboard/components/Navbar'
import RoommateForm from '@/app/roommates/components/RoommateForm'
import api from '@/lib/axios'
import { RoommatePost } from '@/lib/types'

export default function EditRoommatePage() {
  const { id } = useParams()
  const t = useTranslations('roommateForm')

  const { data: post, isLoading } = useQuery<RoommatePost>({
    queryKey: ['roommate', id],
    queryFn: async () => {
      const res = await api.get(`/roommates/${id}/`)
      return res.data
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-64 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <p className="text-gray-500">Annonce introuvable.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href={`/roommates/${id}`}>
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('editTitle')}</h1>
            <p className="text-gray-400 text-sm">{t('editSubtitle')}</p>
          </div>
        </div>

        <RoommateForm mode="edit" initialData={post} postId={id} />
      </div>
    </div>
  )
}