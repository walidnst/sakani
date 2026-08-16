'use client'

import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { Flag, Check, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import { toast } from 'sonner'

interface Report {
  id: number
  reporter: { first_name: string; last_name: string; email: string }
  reported_user: { first_name: string; last_name: string; email: string } | null
  reported_housing: number | null
  reported_housing_title: string | null
  reported_roommate_post: number | null
  reported_roommate_post_title: string | null
  reason: string
  description: string
  is_resolved: boolean
  created_at: string
}

export default function AdminReportsPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const t = useTranslations('adminReports')
  const [tab, setTab] = useState<'unresolved' | 'all'>('unresolved')

  const REASON_LABELS: Record<string, string> = {
    spam: t('reasonSpam'),
    inappropriate: t('reasonInappropriate'),
    scam: t('reasonScam'),
    fake: t('reasonFake'),
    harassment: t('reasonHarassment'),
    other: t('reasonOther'),
  }

  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      router.push('/dashboard')
    }
  }, [user, router])

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reports', tab],
    queryFn: async () => {
      const params = tab === 'unresolved' ? '?is_resolved=false' : ''
      const res = await api.get(`/reports/list/${params}`)
      return res.data
    },
    enabled: user?.role === 'ADMIN',
  })

  const handleResolve = async (id: number) => {
    try {
      await api.patch(`/reports/${id}/resolve/`)
      toast.success(t('resolveSuccess'))
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] })
    } catch {
      toast.error(t('resolveError'))
    }
  }

  if (!user || user.role !== 'ADMIN') {
    return null
  }

  const reports: Report[] = data?.results || []

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Flag className="w-6 h-6 text-red-500" />
            {t('title')}
          </h1>
          <p className="text-gray-400 text-sm">{t('subtitle')}</p>
        </div>

        <div className="flex gap-2 bg-white p-1.5 rounded-xl border border-gray-100 w-fit">
          <button
            onClick={() => setTab('unresolved')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'unresolved' ? 'bg-red-500 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            {t('unresolved')}
          </button>
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'all' ? 'bg-red-500 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            {t('all')}
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-28 bg-gray-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <Card className="border-none shadow-sm rounded-2xl">
            <CardContent className="py-16 text-center">
              <p className="text-gray-400">
                {tab === 'unresolved' ? t('noneUnresolved') : t('noneAtAll')}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => {
              const targetLabel = report.reported_housing_title
                ? t('housingLabel', { title: report.reported_housing_title })
                : report.reported_roommate_post_title
                ? t('roommateLabel', { title: report.reported_roommate_post_title })
                : report.reported_user
                ? t('userLabel', { name: `${report.reported_user.first_name} ${report.reported_user.last_name}` })
                : t('unknownTarget')

              const targetLink = report.reported_housing
                ? `/housings/${report.reported_housing}`
                : report.reported_roommate_post
                ? `/roommates/${report.reported_roommate_post}`
                : null

              return (
                <Card key={report.id} className="border-none shadow-sm rounded-2xl">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900">{targetLabel}</p>
                          {targetLink && (
                            <Link href={targetLink} target="_blank">
                              <ExternalLink className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
                            </Link>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {t('reportedBy', {
                            name: `${report.reporter.first_name} ${report.reporter.last_name}`,
                            email: report.reporter.email,
                          })}
                        </p>
                      </div>
                      <Badge className={report.is_resolved ? 'bg-emerald-50 text-emerald-600 border-0' : 'bg-red-50 text-red-500 border-0'}>
                        {report.is_resolved ? t('resolved') : t('pending')}
                      </Badge>
                    </div>

                    <Badge className="bg-gray-100 text-gray-700 border-0">
                      {REASON_LABELS[report.reason] || report.reason}
                    </Badge>

                    {report.description && (
                      <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                        {report.description}
                      </p>
                    )}

                    <p className="text-xs text-gray-400">
                      {new Date(report.created_at).toLocaleDateString('fr-FR')}
                    </p>

                    {!report.is_resolved && (
                      <Button
                        onClick={() => handleResolve(report.id)}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white gap-2 rounded-xl"
                        size="sm"
                      >
                        <Check className="w-4 h-4" />
                        {t('markResolved')}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}