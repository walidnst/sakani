'use client'

import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Send, MessageCircle, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import { Conversation, Message } from '@/lib/types'

export default function MessagesPage() {
  const { user } = useAuthStore()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const t = useTranslations('messagesPage')
  const conversationIdFromUrl = searchParams.get('conversation')

  const [selectedConversation, setSelectedConversation] = useState<number | null>(
    conversationIdFromUrl ? Number(conversationIdFromUrl) : null
  )
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const [wsMessages, setWsMessages] = useState<Message[]>([])

  const { data: conversationsData } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const res = await api.get('/messages/conversations/')
      return res.data
    },
    refetchInterval: 5000,
  })

  const { data: messagesData } = useQuery({
    queryKey: ['messages', selectedConversation],
    queryFn: async () => {
      if (!selectedConversation) return { results: [] }
      const res = await api.get(`/messages/conversations/${selectedConversation}/messages/`)
      return res.data
    },
    enabled: !!selectedConversation,
  })

  useEffect(() => {
    if (messagesData?.results) {
      setWsMessages(messagesData.results)
    }
  }, [messagesData])

  useEffect(() => {
    if (!selectedConversation) return
    const token = localStorage.getItem('access_token')
    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/chat/${selectedConversation}/?token=${token}`)
    wsRef.current = ws

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      const newMessage: Message = {
        id: data.message_id,
        conversation: selectedConversation,
        sender: {
          id: data.sender_id,
          email: data.sender_email,
          first_name: data.sender_name.split(' ')[0],
          last_name: data.sender_name.split(' ')[1] || '',
          role: 'USER',
          is_verified: false,
          created_at: '',
        },
        content: data.content,
        is_read: false,
        created_at: data.created_at,
      }
      setWsMessages((prev) => {
        const exists = prev.find((m) => m.id === newMessage.id)
        if (exists) return prev
        return [...prev, newMessage]
      })
    }

    return () => ws.close()
  }, [selectedConversation])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [wsMessages])

  const sendMessage = () => {
    if (!message.trim() || !wsRef.current) return
    if (wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ content: message }))
      setMessage('')
    } else {
      api.post(`/messages/conversations/${selectedConversation}/messages/send/`, {
        content: message,
      }).then(() => {
        setMessage('')
        queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation] })
      })
    }
  }

  const conversations: Conversation[] = conversationsData?.results || []
  const filteredConversations = conversations.filter((conv) => {
    const other = conv.participant_one.id === user?.id ? conv.participant_two : conv.participant_one
    return `${other.first_name} ${other.last_name}`.toLowerCase().includes(search.toLowerCase())
  })

  const selectedConv = conversations.find((c) => c.id === selectedConversation)
  const otherUser = selectedConv
    ? selectedConv.participant_one.id === user?.id
      ? selectedConv.participant_two
      : selectedConv.participant_one
    : null

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" style={{ height: 'calc(100vh - 140px)' }}>
          <div className="flex h-full">

            {/* Sidebar conversations */}
            <div className="w-80 border-r border-gray-100 flex flex-col">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900 mb-3">{t('title')}</h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder={t('searchPlaceholder')}
                    className="pl-9 border-gray-200 h-9 text-sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {filteredConversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-6">
                    <MessageCircle className="w-10 h-10 text-gray-200 mb-3" />
                    <p className="text-sm text-gray-400">{t('noConversation')}</p>
                    <p className="text-xs text-gray-300 mt-1">
                      {t('noConversationDesc')}
                    </p>
                  </div>
                ) : (
                  filteredConversations.map((conv) => {
                    const other = conv.participant_one.id === user?.id
                      ? conv.participant_two
                      : conv.participant_one
                    const isSelected = selectedConversation === conv.id

                    return (
                      <button
                        key={conv.id}
                        onClick={() => {
                          setSelectedConversation(conv.id)
                          setWsMessages([])
                        }}
                        className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 ${isSelected ? 'bg-blue-50 border-l-2 border-l-[#2563EB]' : ''}`}
                      >
                        <Avatar className="w-10 h-10 flex-shrink-0">
                          <AvatarFallback className={`text-white text-sm font-medium ${isSelected ? 'bg-[#2563EB]' : 'bg-gray-400'}`}>
                            {other.first_name[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {other.first_name} {other.last_name}
                            </p>
                            {conv.unread_count > 0 && (
                              <span className="w-5 h-5 bg-[#2563EB] text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">
                                {conv.unread_count}
                              </span>
                            )}
                          </div>
                          {conv.last_message && (
                            <p className="text-xs text-gray-400 truncate mt-0.5">
                              {conv.last_message.content}
                            </p>
                          )}
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </div>

            {/* Chat area */}
            <div className="flex-1 flex flex-col">
              {!selectedConversation ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                    <MessageCircle className="w-10 h-10 text-[#2563EB]" />
                  </div>
                  <h3 className="font-semibold text-gray-700 text-lg">{t('yourMessages')}</h3>
                  <p className="text-gray-400 text-sm mt-1 max-w-xs">
                    {t('selectConversation')}
                  </p>
                </div>
              ) : (
                <>
                  {/* Chat header */}
                  <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                    <Avatar className="w-9 h-9">
                      <AvatarFallback className="bg-[#2563EB] text-white text-sm">
                        {otherUser?.first_name[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        {otherUser?.first_name} {otherUser?.last_name}
                      </p>
                      <p className="text-xs text-gray-400">{otherUser?.email}</p>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {wsMessages.map((msg) => {
                      const isMe = msg.sender.id === user?.id
                      return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          {!isMe && (
                            <Avatar className="w-7 h-7 mr-2 flex-shrink-0 mt-1">
                              <AvatarFallback className="bg-gray-200 text-gray-600 text-xs">
                                {msg.sender.first_name[0]}
                              </AvatarFallback>
                            </Avatar>
                          )}
                          <div className={`max-w-xs lg:max-w-md ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                            <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                              isMe
                                ? 'bg-[#2563EB] text-white rounded-br-sm'
                                : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                            }`}>
                              {msg.content}
                            </div>
                            <span className="text-xs text-gray-400 px-1">
                              {new Date(msg.created_at).toLocaleTimeString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input */}
                  <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center gap-3">
                      <Input
                        placeholder={t('typeMessage')}
                        className="flex-1 border-gray-200 rounded-xl h-11"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            sendMessage()
                          }
                        }}
                      />
                      <Button
                        onClick={sendMessage}
                        disabled={!message.trim()}
                        className="bg-[#2563EB] hover:bg-[#1d4ed8] text-white rounded-xl h-11 w-11 p-0 flex-shrink-0"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}