import React from 'react'
import { useChat } from '../../contexts/ChatContext'
import { Users, Circle, X } from 'lucide-react'

const OnlineUsers = ({ isMobile = false, isOpen = false, onClose = null }) => {
  const { onlineUsers } = useChat()

  const content = (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300">
        <Users className="h-4 w-4" />
        <span>Online Users ({onlineUsers.length})</span>
      </div>
      
      <div className="space-y-2">
        {onlineUsers.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No users online</p>
        ) : (
          onlineUsers.map((user, index) => (
            <div
              key={`${user.id}-${index}`}
              className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <div className="relative">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.full_name || 'User'}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                )}
                <Circle className="h-3 w-3 text-green-500 absolute -bottom-0.5 -right-0.5 fill-current" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user.full_name || 'Unknown User'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Online
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )

  if (isMobile) {
    return (
      <>
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
            <div className="fixed right-0 top-0 h-full w-80 bg-white dark:bg-gray-800 shadow-xl animate-slide-down">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Online Users
                  </h2>
                  <button
                    onClick={onClose}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="p-4 overflow-y-auto h-full">
                {content}
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4">
      {content}
    </div>
  )
}

export default OnlineUsers
