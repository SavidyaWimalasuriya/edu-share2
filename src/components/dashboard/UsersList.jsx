import React from 'react'
import { Users, Circle } from 'lucide-react'
import { useChat } from '../../contexts/ChatContext'

const UsersList = () => {
  const { getAllUsers } = useChat()
  const allUsers = getAllUsers()

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <Users className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            All Users ({allUsers.length})
          </h2>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {allUsers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-400 dark:text-gray-500" />
              <p className="text-gray-500 dark:text-gray-400">No users found</p>
            </div>
          ) : (
            allUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="relative">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.full_name || 'User'}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                      {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                  )}
                  {user.isOnline && (
                    <Circle className="h-3 w-3 text-green-500 absolute -bottom-0.5 -right-0.5 fill-current" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {user.full_name || 'Unknown User'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {user.isOnline ? 'Online' : 'Offline'}
                  </p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    user.isOnline ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                  <span className={`text-xs font-medium ${
                    user.isOnline 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {user.isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default UsersList
