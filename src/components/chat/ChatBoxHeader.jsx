import React from 'react'
import { Users, ArrowLeft } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const ChatBoxHeader = ({ onToggleUsers, showUsers, setActiveTab }) => {
  const { user } = useAuth()
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {/* Back button */}
          <button
            onClick={() => setActiveTab && setActiveTab('dashboard')}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Group Chat
            </h2>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onToggleUsers}
            className={`p-2 rounded-lg transition-colors ${
              showUsers
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
            title={showUsers ? 'Hide online users' : 'Show online users'}
          >
            <Users className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatBoxHeader
