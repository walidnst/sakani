'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Bell, LogOut, User, Home, Users, MessageCircle, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuthStore } from '@/store/authStore'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '@/lib/axios'
import LocaleSwitcher from '@/app/components/LocaleSwitcher'

export default function Navbar() {
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const t = useTranslations('common')

  const { data: notifData } = useQuery({
    queryKey: ['unread-count'],
    queryFn: async () => {
      const res = await api.get('/notifications/unread/')
      return res.data
    },
    refetchInterval: 30000,
  })

  const unreadCount = notifData?.unread_count || 0

  const handleLogout = async () => {
    try {
      const refresh = localStorage.getItem('refresh_token')
      await api.post('/auth/logout/', { refresh })
    } catch {}
    logout()
    toast.success('Déconnexion réussie')
    router.push('/login')
  }

  const initials = user
    ? `${user.first_name[0]}${user.last_name[0]}`.toUpperCase()
    : 'U'

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center">
              <Home className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-[#2563EB]">Sakani</span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            <Link href="/housings">
              <Button variant="ghost" className="text-gray-600 hover:text-[#2563EB] hover:bg-blue-50 gap-2">
                <Home className="w-4 h-4" />
                {t('logements')}
              </Button>
            </Link>
            <Link href="/roommates">
              <Button variant="ghost" className="text-gray-600 hover:text-[#10B981] hover:bg-green-50 gap-2">
                <Users className="w-4 h-4" />
                {t('colocataires')}
              </Button>
            </Link>
            <Link href="/messages">
              <Button variant="ghost" className="text-gray-600 hover:text-purple-600 hover:bg-purple-50 gap-2">
                <MessageCircle className="w-4 h-4" />
                {t('messages')}
              </Button>
            </Link>
            <Link href="/favorites">
              <Button variant="ghost" className="text-gray-600 hover:text-red-500 hover:bg-red-50 gap-2">
                <Heart className="w-4 h-4" />
                {t('favoris')}
              </Button>
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">

            <LocaleSwitcher />

            {/* Notifications */}
            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="relative text-gray-500 hover:text-[#2563EB]">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </Button>
            </Link>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 hover:bg-gray-50 px-2">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-[#2563EB] text-white text-sm font-medium">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:block text-sm font-medium text-gray-700">
                    {user?.first_name}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-3 py-2">
                  <p className="text-sm font-medium">{user?.first_name} {user?.last_name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center gap-2 cursor-pointer">
                    <User className="w-4 h-4" />
                    Mon profil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/my-housings" className="flex items-center gap-2 cursor-pointer">
                    <Home className="w-4 h-4" />
                    Mes annonces
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-600 focus:text-red-600 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  )
}