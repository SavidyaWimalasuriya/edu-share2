import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const ChatContext = createContext({})

export const useChat = () => {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [onlineUsers, setOnlineUsers] = useState([])
  const [profilesById, setProfilesById] = useState({})
  const [deletedMessageIds, setDeletedMessageIds] = useState(new Set())
  const [lastSeenMessageId, setLastSeenMessageId] = useState(null)
  const { user } = useAuth()

  // Fetch messages
  useEffect(() => {
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error fetching messages:', error)
      } else {
        setMessages(data || [])
        console.log('Fetched messages:', data?.length || 0)
      }
      setLoading(false)
    }

    fetchMessages()
  }, [])

  // Subscribe to new messages and deletions
  useEffect(() => {
    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new])
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          console.log('DELETE event received:', payload)
          setMessages((prev) => {
            const filtered = prev.filter(m => m.id !== payload.old.id)
            console.log('Messages after deletion:', filtered.length, 'original:', prev.length)
            return filtered
          })
        }
      )
      .subscribe((status) => {
        console.log('Messages channel subscription status:', status)
        if (status === 'SUBSCRIBED') {
          console.log('Successfully subscribed to messages channel')
        } else if (status === 'CHANNEL_ERROR') {
          console.error('Error subscribing to messages channel')
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // Load and keep profiles in sync so we can show sender names
  useEffect(() => {
    const loadProfiles = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')

      if (error) {
        console.error('Error loading profiles:', error)
      } else {
        console.log('Loaded profiles:', data?.length || 0, 'profiles')
        const map = {}
        for (const p of data) map[p.id] = p
        setProfilesById(map)
        console.log('ProfilesById set:', Object.keys(map))
      }
    }

    loadProfiles()

    const channel = supabase
      .channel('profiles')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
        },
        (payload) => {
          console.log('Profile real-time update:', payload.eventType, payload.new || payload.old)
          setProfilesById((prev) => {
            const next = { ...prev }
            if (payload.eventType === 'DELETE') {
              delete next[payload.old.id]
            } else {
              const row = payload.new || payload.old
              next[row.id] = { id: row.id, full_name: row.full_name, avatar_url: row.avatar_url }
            }
            return next
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // Listen for profile updates and refresh profiles data
  useEffect(() => {
    const handleProfileUpdate = async () => {
      console.log('Profile updated, refreshing profiles data...')
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')

      if (!error && Array.isArray(data)) {
        const map = {}
        for (const p of data) map[p.id] = p
        setProfilesById(map)
        console.log('Profiles refreshed:', Object.keys(map))
      }
    }

    window.addEventListener('profileUpdated', handleProfileUpdate)
    
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate)
    }
  }, [])

  // Subscribe to deletion broadcasts
  useEffect(() => {
    const channel = supabase
      .channel('message-deletions')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'message_deletions',
        },
        (payload) => {
          console.log('Deletion broadcast received:', payload.new)
          const deletedMessageId = payload.new.message_id
          setDeletedMessageIds(prev => new Set([...prev, deletedMessageId]))
          
          // Remove the message from local state
          setMessages(prev => {
            const filtered = prev.filter(m => m.id !== deletedMessageId)
            console.log('Message removed via broadcast:', deletedMessageId)
            return filtered
          })
        }
      )
      .subscribe((status) => {
        console.log('Deletion broadcast channel status:', status)
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const getDisplayName = (userId, fallback) => {
    const p = profilesById[userId]
    return p?.full_name || fallback || 'User'
  }

  // Polling fallback: fetch new messages periodically to handle cases
  // where realtime is not enabled or temporarily unavailable
  useEffect(() => {
    const mergeUniqueById = (existing, incoming) => {
      const idToMessage = new Map()
      // Add all existing messages
      for (const m of existing) idToMessage.set(m.id, m)
      // Add/update with incoming messages (this will overwrite existing ones)
      for (const m of incoming) idToMessage.set(m.id, m)
      
      // Convert back to array and sort
      const result = Array.from(idToMessage.values()).sort(
        (a, b) => new Date(a.created_at) - new Date(b.created_at)
      )
      
      // Log if messages were removed (deleted)
      if (result.length < existing.length) {
        console.log('Messages removed via polling:', existing.length - result.length)
      }
      
      return result
    }

    const interval = setInterval(async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })

      if (!error && Array.isArray(data)) {
        setMessages((prev) => mergeUniqueById(prev, data))
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  // Track online users
  useEffect(() => {
    if (!user) return

    const channel = supabase.channel('online-users', {
      config: {
        presence: {
          key: user.id,
        },
      },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        const presenceState = channel.presenceState()
        const allUsers = Object.values(presenceState)
          .flat()
          .map((presence) => presence.user)
          .filter(Boolean)
        
        const uniqueUsers = allUsers.filter((user, index, self) => 
          index === self.findIndex(u => u.id === user.id)
        )
        
        console.log('Presence state:', presenceState)
        console.log('All users before deduplication:', allUsers)
        console.log('Unique users after deduplication:', uniqueUsers)
        
        setOnlineUsers(uniqueUsers)
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key, newPresences)
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key, leftPresences)
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const profile = profilesById[user.id]
          await channel.track({
            user: {
              id: user.id,
              full_name: profile?.full_name || user.user_metadata?.full_name || user.email,
              avatar_url: profile?.avatar_url || user.user_metadata?.avatar_url,
            },
            online_at: new Date().toISOString(),
          })
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, profilesById])

  const sendMessage = async (content, type = 'text', file = null) => {
    if (!user) return { error: { message: 'Not authenticated' } }

    const trimmedContent = (content || '').trim()
    if (!trimmedContent && !file) {
      return { error: { message: 'Message is empty' } }
    }

    let messageData = {
      content: trimmedContent,
      type,
      user_id: user.id,
    }

    // Handle file upload
    if (file && type === 'image') {
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const filePath = `images/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('chat-images')
        .upload(filePath, file)

      if (uploadError) {
        console.error('Error uploading file:', uploadError)
        return { error: uploadError }
      }

      const { data: publicUrlData } = supabase.storage
        .from('chat-images')
        .getPublicUrl(filePath)

      messageData.file_url = publicUrlData?.publicUrl
    }

    // Insert and return the inserted row so UI updates immediately
    const { data, error } = await supabase
      .from('messages')
      .insert([messageData])
      .select('*')
      .single()

    if (error) {
      console.error('Error sending message:', error)
      return { error }
    }

    // Optimistically append to local state in case realtime is not enabled
    if (data) {
      setMessages((prev) => [...prev, data])
    }

    return { data }
  }

  const deleteMessage = async (messageId) => {
    if (!user) {
      console.error('User not authenticated')
      return { error: { message: 'Not authenticated' } }
    }

    console.log('Attempting to delete message:', messageId)
    console.log('Current user:', user.id)

    // First check if the message belongs to the current user
    const message = messages.find(m => m.id === messageId)
    if (!message) {
      console.error('Message not found:', messageId)
      return { error: { message: 'Message not found' } }
    }
    
    if (message.user_id !== user.id) {
      console.error('User cannot delete this message. Message user:', message.user_id, 'Current user:', user.id)
      return { error: { message: 'You can only delete your own messages' } }
    }

    console.log('Message found and belongs to user. Proceeding with deletion...')

    // Test Supabase connection first
    const { data: testData, error: testError } = await supabase
      .from('messages')
      .select('id')
      .eq('id', messageId)
      .single()

    if (testError) {
      console.error('Error accessing message:', testError)
      return { error: testError }
    }

    console.log('Message access test successful:', testData)

    // Delete from database
    const { data, error } = await supabase
      .from('messages')
      .delete()
      .eq('id', messageId)
      .eq('user_id', user.id) // Double check user ownership at DB level
      .select()

    if (error) {
      console.error('Supabase delete error:', error)
      return { error }
    }

    console.log('Message deleted successfully from database:', data)

    // Add to deleted messages set
    setDeletedMessageIds(prev => new Set([...prev, messageId]))

    // Optimistically remove from local state
    setMessages((prev) => {
      const filtered = prev.filter(m => m.id !== messageId)
      console.log('Updated local messages count:', filtered.length)
      return filtered
    })

    // Broadcast deletion to all users via a custom channel
    const { error: broadcastError } = await supabase
      .from('message_deletions')
      .insert([{ message_id: messageId, deleted_by: user.id, deleted_at: new Date().toISOString() }])

    if (broadcastError) {
      console.log('Broadcast deletion failed (this is expected if table doesn\'t exist):', broadcastError)
    }

    return { success: true }
  }

  // Filter out deleted messages
  const filteredMessages = messages.filter(message => !deletedMessageIds.has(message.id))

  const mentionUser = (userId, messageId) => {
    const user = profilesById[userId]
    const displayName = user?.full_name || 'User'
    return `@${displayName} `
  }

  // Calculate unread message count
  const getUnreadCount = () => {
    if (!user || !lastSeenMessageId || messages.length === 0) {
      return 0
    }

    const lastSeenIndex = messages.findIndex(msg => msg.id === lastSeenMessageId)
    if (lastSeenIndex === -1) {
      // If last seen message not found, count all messages not from current user
      return messages.filter(msg => msg.user_id !== user.id).length
    }

    // Count messages after the last seen message that are not from current user
    return messages.slice(lastSeenIndex + 1).filter(msg => msg.user_id !== user.id).length
  }

  // Mark messages as seen (update last seen message ID)
  const markMessagesAsSeen = () => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1]
      setLastSeenMessageId(lastMessage.id)
    }
  }

  // Get all users with their online status
  const getAllUsers = () => {
    const allUsers = Object.values(profilesById)
    const onlineUserIds = new Set(onlineUsers.map(user => user.id))
    
    return allUsers.map(user => ({
      ...user,
      isOnline: onlineUserIds.has(user.id)
    }))
  }

  const value = {
    messages: filteredMessages,
    loading,
    onlineUsers,
    getDisplayName,
    sendMessage,
    deleteMessage,
    deletedMessageIds,
    mentionUser,
    getUnreadCount,
    markMessagesAsSeen,
    lastSeenMessageId,
    getAllUsers,
    profilesById,
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}
