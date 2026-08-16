'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, Wallet, Users, MessageCircle, Calendar, Cigarette, UserPlus, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import Navbar from '@/app/dashboard/components/Navbar'
import ReportButton from '@/app/components/ReportButton'
import api from '@/lib/axios'
import { RoommatePost } from '@/lib/types'
import { useAuthStore } from '@/store/authStore'
import { toast } from 'sonner'

export default function RoommateDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { user } = useAuthStore()
  const t = useTranslations('roommateDetail')

  const [showRequestForm, setShowRequestForm] = useState(false)
  const [requestMessage, setRequestMessage] = useState('')
  const [requestSent, setRequestSent] = useState(false)
  const [sendingRequest, setSendingRequest] = useState(false)

  const { data: post, isLoading } = useQuery<RoommatePost>({
    queryKey: ['roommate', id],
    queryFn: async () => {
      const res = await api.get(`/roommates/${id}/`)
      return res.data
    },
  })

  const handleContact = async () => {
    if (!post) return
    try {
      const res = await api.post('/messages/conversations/create/', {
        user_id: post.owner.id,
      })
      router.push(`/messages?conversation=${res.data.id}`)
    } catch {
      toast.error(t('contactError'))
    }
  }

  const handleSendRequest = async () => {
    if (!post) return
    setSendingRequest(true)
    try {
      await api.post('/roommates/requests/', {
        post: post.id,
        message: requestMessage,
      })
      toast.success(t('requestSuccess'))
      setRequestSent(true)
      setShowRequestForm(false)
    } catch (err: any) {
      const errorMsg = err?.response?.data?.post?.[0] || t('requestError')
      toast.error(errorMsg)
    } finally {
      setSendingRequest(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-40 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!post) return null

  const isOwner = user?.id === post.owner?.id
  const genderLabel = post.gender_preference === 'M' ? t('genderMale') : post.gender_preference === 'F' ? t('genderFemale') : t('genderAny')

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Back */}
        <Link href="/roommates">
          <Button variant="ghost" className="gap-2 mb-6 text-gray-500 hover:text-gray-900 -ml-2">
            <ArrowLeft className="w-4 h-4" />
            {t('back')}
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left — Main content */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-sm rounded-2xl">
              <CardContent className="p-6 space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-emerald-50 text-[#10B981] border-0 capitalize">
                      {t('colocation')}
                    </Badge>
                    {post.is_active && (
                      <Badge className="bg-[#10B981]/90 text-white border-0">
                        {t('active')}
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">{post.title}</h1>
                  <div className="flex items-center gap-2 mt-2 text-gray-500">
                    <MapPin className="w-4 h-4 text-[#10B981]" />
                    <span className="capitalize font-medium text-gray-700">{post.city}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-50">
                  <div className="text-center">
                    <Wallet className="w-5 h-5 text-[#10B981] mx-auto mb-1" />
                    <p className="text-sm font-semibold text-gray-900">
                      {Number(post.budget).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400">{t('budget')}</p>
                  </div>
                  <div className="text-center">
                    <Users className="w-5 h-5 text-[#10B981] mx-auto mb-1" />
                    <p className="text-sm font-semibold text-gray-900">{genderLabel}</p>
                    <p className="text-xs text-gray-400">{t('preference')}</p>
                  </div>
                  <div className="text-center">
                    <Cigarette className="w-5 h-5 text-[#10B981] mx-auto mb-1" />
                    <p className="text-sm font-semibold text-gray-900">
                      {post.smoker_preference ? t('accepted') : t('no')}
                    </p>
                    <p className="text-xs text-gray-400">{t('smoker')}</p>
                  </div>
                </div>

                <div>
                  <h2 className="font-semibold text-gray-900 mb-2">{t('description')}</h2>
                  <p className="text-gray-600 leading-relaxed text-sm">{post.description}</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{t('publishedOn', { date: new Date(post.created_at).toLocaleDateString('fr-FR') })}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right — Sidebar */}
          <div className="space-y-4">
            <Card className="border-none shadow-sm rounded-2xl">
              <CardContent className="p-5 space-y-4">
                <h3 className="font-semibold text-gray-900">{t('publishedBy')}</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#10B981] to-emerald-400 flex items-center justify-center text-white font-bold text-lg shadow">
                    {post.owner.first_name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {post.owner.first_name} {post.owner.last_name}
                    </p>
                    <p className="text-xs text-gray-400">{post.owner.email}</p>
                  </div>
                </div>

                {!isOwner ? (
                  <div className="space-y-3">
                    <Button
                      onClick={handleContact}
                      className="w-full bg-[#10B981] hover:bg-[#059669] text-white gap-2 rounded-xl"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {t('contact')}
                    </Button>

                    {requestSent ? (
                      <Badge className="w-full justify-center bg-blue-50 text-blue-600 border-0 py-2">
                        {t('requestSent')}
                      </Badge>
                    ) : showRequestForm ? (
                      <div className="space-y-2 p-3 bg-gray-50 rounded-xl">
                        <textarea
                          placeholder={t('messagePlaceholder')}
                          value={requestMessage}
                          onChange={(e) => setRequestMessage(e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md resize-none bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent"
                        />
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="flex-1 rounded-xl"
                            onClick={() => setShowRequestForm(false)}
                            disabled={sendingRequest}
                          >
                            {t('cancel')}
                          </Button>
                          <Button
                            onClick={handleSendRequest}
                            className="flex-1 bg-[#10B981] hover:bg-[#059669] text-white gap-2 rounded-xl"
                            disabled={sendingRequest}
                          >
                            <Send className="w-4 h-4" />
                            {sendingRequest ? t('sending') : t('confirm')}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        onClick={() => setShowRequestForm(true)}
                        className="w-full border-[#10B981] text-[#10B981] hover:bg-emerald-50 gap-2 rounded-xl"
                      >
                        <UserPlus className="w-4 h-4" />
                        {t('sendRequest')}
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Badge className="w-full justify-center bg-emerald-50 text-[#10B981] border-0 py-1.5">
                      {t('yourListing')}
                    </Badge>

                    <Link href={`/roommates/${post.id}/edit`}>
                      <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl">
                        ✏️ {t('edit')}
                      </Button>
                    </Link>

                    <Button
                      variant="outline"
                      className="w-full border-red-200 text-red-500 hover:bg-red-50 rounded-xl"
                      onClick={async () => {
                        const confirmed = window.confirm(t('deleteConfirm'))
                        if (!confirmed) return

                        try {
                          await api.delete(`/roommates/${post.id}/`)
                          toast.success(t('deleteSuccess'))
                          router.push('/roommates')
                        } catch {
                          toast.error(t('deleteError'))
                        }
                      }}
                    >
                      🗑 {t('delete')}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {!isOwner && (
              <div className="text-center">
                <ReportButton targetType="roommate_post" targetId={post.id} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}