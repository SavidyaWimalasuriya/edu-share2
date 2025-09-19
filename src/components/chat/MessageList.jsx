import React, { useEffect, useRef, useState } from 'react'
import { useChat } from '../../contexts/ChatContext'
import { useAuth } from '../../contexts/AuthContext'
import { Image, FileText, ArrowDown, Trash2, Download } from 'lucide-react'

const MessageList = ({ onMentionUser }) => {
  const { messages, loading, getDisplayName, deleteMessage, mentionUser, profilesById } = useChat()
  const { user } = useAuth()
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [isNearBottom, setIsNearBottom] = useState(true)
  const [showDeletePopup, setShowDeletePopup] = useState(null)
  const [showDownloadPopup, setShowDownloadPopup] = useState(null)
  const [showImageOptionsPopup, setShowImageOptionsPopup] = useState(null)
  const longPressTimer = useRef(null)
  const [dragStartPos, setDragStartPos] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [draggedMessageId, setDraggedMessageId] = useState(null)
  const [dragOffset, setDragOffset] = useState(0)
  const [mentionThresholdReached, setMentionThresholdReached] = useState(false)
  const lastTapRef = useRef(0)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const checkScrollPosition = () => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current
      const nearBottom = scrollHeight - scrollTop - clientHeight < 100
      setIsNearBottom(nearBottom)
      setShowScrollButton(!nearBottom)
    }
  }

  useEffect(() => {
    // Only auto-scroll if user is already near the bottom
    if (isNearBottom) {
      scrollToBottom()
    }
  }, [messages, isNearBottom])

  useEffect(() => {
    const container = messagesContainerRef.current
    if (container) {
      container.addEventListener('scroll', checkScrollPosition)
      return () => container.removeEventListener('scroll', checkScrollPosition)
    }
  }, [])

  // Cleanup long press timer on unmount
  useEffect(() => {
    return () => {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current)
      }
    }
  }, [])

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const handleLongPressStart = (messageId, messageType, userId) => {
    longPressTimer.current = setTimeout(() => {
      if (messageType === 'image') {
        if (userId === user?.id) {
          // User's own image: show options (download + delete)
          setShowImageOptionsPopup(messageId)
        } else {
          // Other user's image: show download only
          setShowDownloadPopup(messageId)
        }
      } else if (userId === user?.id) {
        // Only allow delete for user's own text messages
        setShowDeletePopup(messageId)
      }
    }, 500) // 500ms long press
  }

  const handleLongPressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  const handleDeleteMessage = async (messageId) => {
    console.log('Delete button clicked for message:', messageId)
    
    try {
      const result = await deleteMessage(messageId)
      if (result.error) {
        console.error('Failed to delete message:', result.error.message)
        alert(`Failed to delete message: ${result.error.message}`)
      } else {
        console.log('Message deleted successfully')
      }
    } catch (error) {
      console.error('Unexpected error during deletion:', error)
      alert('An unexpected error occurred while deleting the message')
    }
    
    setShowDeletePopup(null)
  }

  const handleCancelDelete = () => {
    setShowDeletePopup(null)
  }

  const handleDownloadImage = async (imageUrl, messageId) => {
    try {
      console.log('Downloading image:', imageUrl)
      
      // Fetch the image
      const response = await fetch(imageUrl)
      if (!response.ok) {
        throw new Error('Failed to fetch image')
      }
      
      const blob = await response.blob()
      
      // Create a temporary URL for the blob
      const url = window.URL.createObjectURL(blob)
      
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a')
      link.href = url
      link.download = `chat-image-${messageId}-${Date.now()}.jpg`
      
      // Append to body, click, and remove
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // Clean up the blob URL
      window.URL.revokeObjectURL(url)
      
      console.log('Image downloaded successfully')
      setShowDownloadPopup(null)
    } catch (error) {
      console.error('Error downloading image:', error)
      alert('Failed to download image. Please try again.')
    }
  }

  const handleCancelDownload = () => {
    setShowDownloadPopup(null)
  }

  const handleImageDownload = (messageId) => {
    const message = messages.find(m => m.id === messageId)
    if (message && message.file_url) {
      handleDownloadImage(message.file_url, message.id)
    }
    setShowImageOptionsPopup(null)
  }

  const handleImageDelete = (messageId) => {
    handleDeleteMessage(messageId)
    setShowImageOptionsPopup(null)
  }

  const handleCancelImageOptions = () => {
    setShowImageOptionsPopup(null)
  }

  // Handle mention functionality
  const handleMentionUser = (userId, messageId) => {
    if (onMentionUser) {
      const mentionText = mentionUser(userId, messageId)
      onMentionUser(mentionText)
    }
  }

  // Double tap detection for computer screens
  const handleDoubleTap = (userId, messageId) => {
    const now = Date.now()
    const DOUBLE_TAP_DELAY = 300
    
    if (lastTapRef.current && (now - lastTapRef.current) < DOUBLE_TAP_DELAY) {
      // Double tap detected
      handleMentionUser(userId, messageId)
    }
    lastTapRef.current = now
  }

  // Drag detection for mobile screens
  const handleDragStart = (e, userId, messageId) => {
    if (e.touches) {
      // Mobile touch
      const touch = e.touches[0]
      console.log('Drag start:', messageId, touch.clientX, touch.clientY)
      setDragStartPos({ x: touch.clientX, y: touch.clientY })
      setIsDragging(true)
      setDraggedMessageId(messageId)
      setDragOffset(0)
      setMentionThresholdReached(false)
    }
  }

  const handleDragMove = (e, userId, messageId) => {
    if (!isDragging || !dragStartPos || !e.touches) return
    
    const touch = e.touches[0]
    const deltaX = touch.clientX - dragStartPos.x
    const deltaY = Math.abs(touch.clientY - dragStartPos.y)
    
    // Only allow horizontal dragging (not too much vertical movement)
    if (deltaY < 100) {
      // Update drag offset for visual feedback with enhanced range
      const maxOffset = 150 // Increased maximum pixels to move
      const clampedOffset = Math.max(0, Math.min(deltaX, maxOffset))
      
      // Add slight resistance for better feel
      const easedOffset = clampedOffset * 0.9
      console.log('Drag move:', deltaX, easedOffset)
      setDragOffset(easedOffset)
      
      // Check if mention threshold is reached
      if (deltaX > 80 && !mentionThresholdReached) {
        setMentionThresholdReached(true)
        handleMentionUser(userId, messageId)
        // Add a brief animation before resetting
        setTimeout(() => {
          setIsDragging(false)
          setDragStartPos(null)
          setDragOffset(0)
          setMentionThresholdReached(false)
        }, 300)
      }
    }
  }

  const handleDragEnd = () => {
    setIsDragging(false)
    setDragStartPos(null)
    setDraggedMessageId(null)
    setDragOffset(0)
    setMentionThresholdReached(false)
  }

  // Render message content with styled mentions
  const renderMessageWithMentions = (content) => {
    if (!content) return ''
    
    // Split content by @mentions (including spaces and common characters)
    // This regex matches @username followed by a space or end of string
    const parts = content.split(/(@[^\s]+(?:\s|$))/g)
    
    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        // This is a mention - style it with light green color
        return (
          <span key={index} className="text-green-500 dark:text-green-400 font-semibold">
            {part}
          </span>
        )
      }
      return part
    })
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-500 dark:text-gray-400">Loading messages...</div>
      </div>
    )
  }

  return (
    <div className="relative flex-1 overflow-y-auto p-4 space-y-4 chat-scrollbar" ref={messagesContainerRef} style={{ maxHeight: 'calc(100vh - 200px)' }}>
      {/* Hint about automatic message deletion */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-4">
        <p className="text-sm text-amber-800 dark:text-amber-200 text-center">
          All messages will be automatically deleted week by week.
        </p>
      </div>
      
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <div className="text-center text-gray-500 dark:text-gray-400">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No messages yet. Start the conversation!</p>
          </div>
        </div>
      ) : (
        <>
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.user_id === user?.id ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
              style={{
                transform: draggedMessageId === message.id && isDragging ? `translateX(${dragOffset}px)` : 'translateX(0px)',
                transition: draggedMessageId === message.id && isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                opacity: draggedMessageId === message.id && isDragging ? 0.8 : 1,
                backgroundColor: draggedMessageId === message.id && mentionThresholdReached ? 'rgba(34, 197, 94, 0.15)' : 'transparent',
                borderRadius: draggedMessageId === message.id && mentionThresholdReached ? '12px' : '0px',
                border: draggedMessageId === message.id && isDragging ? '2px solid rgba(59, 130, 246, 0.6)' : 'none',
                boxShadow: draggedMessageId === message.id && isDragging ? '0 4px 12px rgba(0, 0, 0, 0.15)' : 'none',
                zIndex: draggedMessageId === message.id && isDragging ? 10 : 'auto'
              }}
            >
              {/* Drag progress indicator */}
              {draggedMessageId === message.id && isDragging && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-full opacity-50"
                     style={{ width: `${Math.min((dragOffset / 150) * 100, 100)}%` }}>
                </div>
              )}
              
              <div className="relative">
                {message.user_id !== user?.id && (
                  <div className="flex items-center space-x-2 mb-1">
                    {(() => {
                      const profile = profilesById?.[message.user_id]
                      return profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt={profile.full_name || 'User'}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                          {(profile?.full_name || 'U').charAt(0).toUpperCase()}
                        </div>
                      )
                    })()}
                    <div className="text-xs font-semibold opacity-75">
                      {getDisplayName(message.user_id, 'Unknown User')}
                    </div>
                  </div>
                )}
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg break-words overflow-wrap-anywhere ${
                    message.user_id === user?.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                  } ${
                    message.user_id === user?.id ? 'cursor-pointer select-none' : 'cursor-pointer select-none'
                  }`}
                  onMouseDown={() => message.user_id === user?.id && handleLongPressStart(message.id, message.type, message.user_id)}
                  onMouseUp={handleLongPressEnd}
                  onMouseLeave={handleLongPressEnd}
                  onTouchStart={(e) => {
                    if (message.user_id === user?.id) {
                      handleLongPressStart(message.id, message.type, message.user_id)
                    } else {
                      handleDragStart(e, message.user_id, message.id)
                    }
                  }}
                  onTouchMove={(e) => {
                    if (message.user_id !== user?.id) {
                      handleDragMove(e, message.user_id, message.id)
                    }
                  }}
                  onTouchEnd={(e) => {
                    if (message.user_id === user?.id) {
                      handleLongPressEnd()
                    } else {
                      handleDragEnd()
                    }
                  }}
                  onClick={() => {
                    if (message.user_id !== user?.id) {
                      handleDoubleTap(message.user_id, message.id)
                    }
                  }}
                >
                
                {message.type === 'image' && message.file_url ? (
                  <div className="space-y-2">
                    <img
                      src={message.file_url}
                      alt="Shared image"
                      className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity select-none"
                      onClick={() => window.open(message.file_url, '_blank')}
                      onMouseDown={() => handleLongPressStart(message.id, message.type, message.user_id)}
                      onMouseUp={handleLongPressEnd}
                      onMouseLeave={handleLongPressEnd}
                      onTouchStart={() => handleLongPressStart(message.id, message.type, message.user_id)}
                      onTouchEnd={handleLongPressEnd}
                    />
                    {message.content && (
                      <p className="text-sm break-words overflow-wrap-anywhere">
                        {renderMessageWithMentions(message.content)}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap break-words overflow-wrap-anywhere">
                    {renderMessageWithMentions(message.content)}
                  </p>
                )}
                
                <div className="text-xs opacity-75 mt-1">
                  {formatTime(message.created_at)}
                </div>
                </div>
                
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </>
      )}
      
      {/* Scroll to bottom button */}
      {showScrollButton && (
        <button
          onClick={scrollToBottom}
          className="fixed bottom-20 right-4 bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition-all duration-200 z-10"
          title="Scroll to bottom"
        >
          <ArrowDown className="h-5 w-5" />
        </button>
      )}

      {/* Delete Confirmation Popup */}
      {showDeletePopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md mx-4 shadow-xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-red-100 dark:bg-red-900/20 p-2 rounded-full">
                <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Delete Message
              </h3>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                Are you sure you want to delete this message?
              </p>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Important:</strong> This message will be deleted from everyone's chat and cannot be recovered.
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3 justify-end">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteMessage(showDeletePopup)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete Message</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Download Image Popup */}
      {showDownloadPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md mx-4 shadow-xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-blue-100 dark:bg-blue-900/20 p-2 rounded-full">
                <Download className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Download Image
              </h3>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                Do you want to download this image to your device?
              </p>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Note:</strong> The image will be saved to your default downloads folder.
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3 justify-end">
              <button
                onClick={handleCancelDownload}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const message = messages.find(m => m.id === showDownloadPopup)
                  if (message && message.file_url) {
                    handleDownloadImage(message.file_url, message.id)
                  }
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download Image</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Options Popup (Download + Delete for user's own images) */}
      {showImageOptionsPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md mx-4 shadow-xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-purple-100 dark:bg-purple-900/20 p-2 rounded-full">
                <Image className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Image Options
              </h3>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                What would you like to do with this image?
              </p>
              <div className="space-y-3">
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>Download:</strong> Save the image to your device
                  </p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                  <p className="text-sm text-red-800 dark:text-red-200">
                    <strong>Delete:</strong> Remove this image from the chat permanently
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3 justify-end">
              <button
                onClick={handleCancelImageOptions}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleImageDownload(showImageOptionsPopup)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
              <button
                onClick={() => handleImageDelete(showImageOptionsPopup)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MessageList
