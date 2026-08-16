'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Home, Users, MessageCircle, Plus, ArrowRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { toast } from 'sonner'
import api from '@/lib/axios'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const t = useTranslations('dashboard')

  const cards = [
    {
      key: 'housing',
      title: t('housingTitle'),
      description: t('housingDesc'),
      action: t('housingAction'),
      icon: Home,
      href: '/housings',
      color: 'bg-blue-50',
      iconColor: 'text-[#2563EB]',
      border: 'border-l-[#2563EB]',
    },
    {
      key: 'roommate',
      title: t('roommateTitle'),
      description: t('roommateDesc'),
      action: t('roommateAction'),
      icon: Users,
      href: '/roommates',
      color: 'bg-green-50',
      iconColor: 'text-[#10B981]',
      border: 'border-l-[#10B981]',
    },
    {
      key: 'messages',
      title: t('messagesTitle'),
      description: t('messagesDesc'),
      action: t('messagesAction'),
      icon: MessageCircle,
      href: '/messages',
      color: 'bg-purple-50',
      iconColor: 'text-purple-600',
      border: 'border-l-purple-500',
    },
  ]

  const quickActions = [
    {
      title: t('publishHousing'),
      href: '/housings/create',
      color: 'bg-[#2563EB]',
    },
    {
      title: t('searchRoommate'),
      href: '/roommates/create',
      color: 'bg-[#10B981]',
    },
  ]

  const handleSendVerification = async () => {
    try {
      await api.post('/auth/send-verification/')
      toast.success(t('verifyEmailSuccess'))
    } catch {
      toast.error(t('verifyEmailError'))
    }
  }

  return (
    <div className="space-y-8">

      {/* Banner vérification email */}
      {user && !user.is_verified && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-xl">📧</span>
            </div>
            <div>
              <p className="font-medium text-amber-800 text-sm">{t('verifyEmailTitle')}</p>
              <p className="text-amber-600 text-xs mt-0.5">
                {t('verifyEmailDesc')}
              </p>
            </div>
          </div>
          <Button
            onClick={handleSendVerification}
            className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm flex-shrink-0"
          >
            {t('verifyEmailButton')}
          </Button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('greeting', { name: user?.first_name || '' })} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {t('subtitle')}
          </p>
        </div>
        <div className="hidden md:flex gap-3">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href}>
              <Button className={`${action.color} hover:opacity-90 text-white gap-2`}>
                <Plus className="w-4 h-4" />
                {action.title}
              </Button>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: t('statAvailable'), value: '—', color: 'text-[#2563EB]' },
          { label: t('statRequests'), value: '—', color: 'text-[#10B981]' },
          { label: t('statUnread'), value: '0', color: 'text-purple-600' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm">
            <CardContent className="p-6">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link key={card.href} href={card.href}>
              <Card className={`border-l-4 ${card.border} hover:shadow-md transition-all duration-200 cursor-pointer group h-full`}>
                <CardContent className="p-6 space-y-4">
                  <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${card.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{card.title}</h3>
                    <p className="text-gray-500 text-sm mt-1">{card.description}</p>
                  </div>
                  <div className={`flex items-center gap-1 text-sm font-medium ${card.iconColor} group-hover:gap-2 transition-all`}>
                    {card.action}
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Mobile quick actions */}
      <div className="md:hidden grid grid-cols-2 gap-3">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href}>
            <Button className={`${action.color} hover:opacity-90 text-white w-full gap-2`}>
              <Plus className="w-4 h-4" />
              {action.title}
            </Button>
          </Link>
        ))}
      </div>
    </div>
  )
}