'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { Notification } from '@/lib/types'
import { toast } from 'sonner'

export default function NotificationsPage() {
  const queryClient = useQueryClient()
  const t = useTranslations('notifications')

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications/')
      return res.data
    },
  })

  const markAllRead = useMutation({
    mutationFn: async () => {
      await api.post('/notifications/mark-all-read/')
    },
    onSuccess: () => {
      toast.success(t('markAllReadSuccess'))
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const markRead = useMutation({
    mutationFn: async (id: number) => {
      await api.post(`/notifications/${id}/read/`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const notifications: Notification[] = data?.results || data || []
  const unreadCount = notifications.filter((n) => !n.is_read).length

  const typeConfig: Record<string, { color: string; icon: string }> = {
    message: { color: 'bg-purple-50 text-purple-600', icon: '💬' },
    housing: { color: 'bg-blue-50 text-[#2563EB]', icon: '🏠' },
    roommate: { color: 'bg-green-50 text-[#10B981]', icon: '👥' },
    system: { color: 'bg-gray-50 text-gray-600', icon: '⚙️' },
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              {t('title')}
              {unreadCount > 0 && (
                <Badge className="bg-[#2563EB] text-white border-0">
                  {unreadCount}
                </Badge>
              )}
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {notifications.length > 1
                ? t('countPlural', { count: notifications.length })
                : t('countSingular', { count: notifications.length })}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              className="gap-2 border-gray-200 text-gray-600"
              onClick={() => markAllRead.mutate()}
            >
              <CheckCheck className="w-4 h-4" />
              {t('markAllRead')}
            </Button>
          )}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-20 animate-pulse shadow-sm" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-[#2563EB]" />
            </div>
            <h3 className="font-semibold text-gray-700 text-lg">{t('emptyTitle')}</h3>
            <p className="text-gray-400 text-sm mt-1">
              {t('emptyDesc')}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => {
              const config = typeConfig[notif.type] || typeConfig.system
              return (
                <Card
                  key={notif.id}
                  className={`border-none shadow-sm rounded-2xl cursor-pointer transition-all hover:shadow-md ${!notif.is_read ? 'border-l-4 border-l-[#2563EB]' : ''}`}
                  onClick={() => !notif.is_read && markRead.mutate(notif.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg ${config.color}`}>
                        {config.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-sm font-medium ${!notif.is_read ? 'text-gray-900' : 'text-gray-600'}`}>
                            {notif.title}
                          </p>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {!notif.is_read && (
                              <div className="w-2 h-2 rounded-full bg-[#2563EB]" />
                            )}
                            <span className="text-xs text-gray-400">
                              {new Date(notif.created_at).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.body}</p>
                      </div>
                    </div>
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