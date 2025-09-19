import React from 'react'
import { ArrowLeft } from 'lucide-react'
import ChatLayout from '../chat/ChatLayout'
import UsersList from './UsersList'
import UserSettings from './UserSettings'
import PapersList from './PapersList'
import HelpGuide from './HelpGuide'
import CalendarView from './CalendarView'

const DashboardContent = ({ activeTab, setActiveTab }) => {
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return null // Dashboard buttons are handled by DashboardButtons component
      case 'chat':
        return <ChatLayout isDashboardMode={true} setActiveTab={setActiveTab} />
      case 'papers':
        return (
          <div className="h-full flex flex-col overflow-hidden">
            <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <PapersList />
            </div>
          </div>
        )
      case 'users':
        return (
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
            <UsersList />
          </div>
        )
      case 'settings':
        return (
          <div className="h-full flex flex-col overflow-hidden">
            <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <UserSettings />
            </div>
          </div>
        )
      case 'calendar':
        return (
          <div className="h-full flex flex-col">
            <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <CalendarView />
            </div>
          </div>
        )
      case 'help':
        return (
          <div className="h-full flex flex-col overflow-hidden">
            <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <HelpGuide />
            </div>
          </div>
        )
      case 'analytics':
      case 'security':
      case 'notifications':
        return (
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">⚙️</div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  This feature is coming soon
                </p>
              </div>
            </div>
          </div>
        )
      default:
        return <ChatLayout isDashboardMode={true} setActiveTab={setActiveTab} />
    }
  }

  return (
    <div className="h-full">
      {renderContent()}
    </div>
  )
}

export default DashboardContent
